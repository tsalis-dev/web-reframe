import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

function metrics(repo,check){
 const skill=join(repo,'skills/web-reframe');
 const read=f=>readFileSync(join(skill,f),'utf8');
 const refs=readdirSync(join(skill,'references')).map(n=>'references/'+n);
 const entry=read('SKILL.md');
 const links=f=>[...new Set(Array.from(read(f).matchAll(/\]\(([^)]+)\)/g),m=>m[1]))];
 const neighbors=f=>links(f).map(u=>join(dirname(f),u.split('#')[0]).replaceAll('\\','/')).filter(u=>u.endsWith('.md'));
 const sizes=list=>list.reduce((n,f)=>n+read(f).length,0);
 const reach=f=>{
  let files=['references/'+f+'.md'];
  for(let hop=0;hop<2;hop++)files=[...new Set([...files,...files.flatMap(neighbors)])];
  return [files.length,sizes(files)];
 };
 if(check){
  const routes=entry.split('\n').filter(l=>l.startsWith('| ')).slice(2);
  const covered=new Set();
  for(const row of routes){
   const names=row.split('|')[2].trim().split(/, | or /);
   assert.ok(names.length<=2);
   for(const n of names)covered.add('references/'+n+'.md');
  }
  assert.deepEqual([...covered].sort(),refs.sort());
  for(const file of refs){
   assert.ok(!links(file).some(t=>/\.(html|js|css)$/.test(t)));
   for(const [,path] of read(file).matchAll(/`((?:assets|scripts)\/[\w./-]+)`/g))assert.ok(existsSync(join(skill,path)),file+' '+path);
  }
  assert.doesNotMatch(read('references/toolkit.md'),/use the standalone example/);
  assert.doesNotMatch(readFileSync(join(repo,'tests/README.md'),'utf8'),/Guided yoga prompt in the README/);
  assert.ok(readFileSync(join(repo,'README.md'),'utf8').includes('docs/web-reframe-cover.png'));
 }
 return {entryChars:entry.length,referenceLinks:refs.reduce((n,f)=>n+links(f).length,0),
  implementation:reach('implementation'),fidelity:reach('fidelity'),preview:reach('preview'),
  liveReadChars:entry.length+sizes(['references/observe.md','references/motion.md'])};
}
if(process.argv[2])console.log('Baseline',metrics(resolve(process.argv[2]),false));
console.log('Current',metrics(fileURLToPath(new URL('..',import.meta.url)),true));
