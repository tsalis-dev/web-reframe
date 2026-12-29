// Read only. Ignore rules cannot establish that a deployment excludes a file.
import {lstatSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';

const cwd=resolve(process.argv[2]||'.');
function git(...args){
  return spawnSync('git',['--no-optional-locks',...args],{cwd,encoding:'utf8',timeout:4000});
}
function inspect(){
  for(const [index,path] of [cwd,join(cwd,'.web-reframe'),join(cwd,'.web-reframe/project.md')].entries()){
    const stat=lstatSync(path,{throwIfNoEntry:false});
    if(!stat&&index===0)return 'missing project';
    if(stat&&(stat.isSymbolicLink()||!(index===2?stat.isFile():stat.isDirectory())))return 'unsafe path';
  }
  const repo=git('rev-parse','--is-inside-work-tree');
  if(repo.status!==0||repo.stdout.trim()!=='true')return 'Git unavailable or outside work tree';
  const tracked=git('ls-files','--','.web-reframe');
  if(tracked.status!==0)return 'tracking unknown';
  if(tracked.stdout)return 'already tracked';
  const ignored=git('check-ignore','-q','--','.web-reframe/project.md');
  return ignored.status===0?'ignored by Git':ignored.status===1?'unignored':'ignore status unknown';
}
const status=inspect();
console.log(JSON.stringify({status,servingAndDeployment:'unverified',writes:0}));
if(status!=='ignored by Git')process.exitCode=2;
