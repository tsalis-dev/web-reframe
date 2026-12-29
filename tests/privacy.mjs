import {execFileSync,spawnSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const cwd=mkdtempSync(join(tmpdir(),'wr-private-'));
// A user can put their temporary directory under another Git checkout.
process.env.GIT_CEILING_DIRECTORIES=dirname(cwd);
const cli=fileURLToPath(new URL('../skills/web-reframe/scripts/privacy.mjs',import.meta.url));
const git=(...args)=>execFileSync('git',args,{cwd,stdio:'pipe'});
function expect(status){
 const r=spawnSync(process.execPath,[cli,cwd],{cwd,encoding:'utf8'});
 assert.equal(JSON.parse(r.stdout).status,status);
 assert.equal(r.status,status==='ignored by Git'?0:2);
}
try{
 expect('Git unavailable or outside work tree');
 git('init','-q');
 writeFileSync(join(cwd,'.gitignore'),'!.web-reframe/\n!.web-reframe/project.md\n');
 expect('unignored');
 assert.ok(!existsSync(join(cwd,'.web-reframe')));
 writeFileSync(join(cwd,'.gitignore'),'.web-reframe/\n');
 expect('ignored by Git');
 mkdirSync(join(cwd,'.web-reframe'));
 writeFileSync(join(cwd,'.web-reframe/project.md'),'test');
 git('add','-f','.web-reframe/project.md');
 expect('already tracked');
 console.log('Memory preflight passed');
}finally{rmSync(cwd,{recursive:true,force:true})}
