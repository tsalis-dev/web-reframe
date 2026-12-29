import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {rm,unlink,mkdtemp,mkdir,readFile,writeFile,symlink,access,stat,cp,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const temp=await mkdtemp(join(tmpdir(),'web reframe '));
try {
const run=(...args)=>execFileSync(process.execPath,[join(root,'scripts','install.mjs'),...args],{cwd:temp,env:{...process.env,HOME:temp,USERPROFILE:temp},stdio:'pipe'});
const source=join(root,'skills','web-reframe');
const metadata=JSON.parse(await readFile(join(root,'scripts','skill.json'),'utf8'));
const missing=async p=>assert.rejects(access(p),e=>e.code==='ENOENT');
for(const [host,dir] of [['codex','.agents'],['antigravity','.agents'],['claude','.claude']]){
 const target=join(temp,host+' café');
 await mkdir(target);
 const skill=join(target,dir,'skills','web-reframe'),entry=join(skill,'SKILL.md');
 run(host,target,'--dry-run');assert.deepEqual(await readdir(target),[]);
 assert.throws(()=>run(host,target,'--check'));await missing(entry);
 run(host,target);run(host,target,'--check');
 for(const name of Object.keys(metadata.files))assert.deepEqual(await readFile(join(skill,name)),await readFile(join(source,name)));
 const before=(await stat(entry)).mtimeMs;
 run(host,target);assert.equal((await stat(entry)).mtimeMs,before);
 const out=join(target,'catalog.json');
 execFileSync(process.execPath,[join(skill,'scripts','simulate.mjs'),'catalog','30','42',out],{cwd:temp,stdio:'pipe'});
 assert.equal(JSON.parse(await readFile(out)).records.length,30);
 await writeFile(entry,'keep my decisions');
 for(const mode of [[],['--check'],['--dry-run']])assert.throws(()=>run(host,target,...mode));
 assert.equal(await readFile(entry,'utf8'),'keep my decisions')
}
for(const [host,parent] of [['claude','.claude'],['codex','.agents'],['antigravity','.gemini/config']]){
 const dir=join(temp,parent,'skills','web-reframe');
 const plan=run(host,'--global','--dry-run').toString();
 assert.ok(plan.includes(dir));await missing(dir);
 run(host,'--global');run(host,'--global','--check');
 await writeFile(join(dir,'SKILL.md'),'personal');
 assert.throws(()=>run(host,'--global'));
 assert.equal(await readFile(join(dir,'SKILL.md'),'utf8'),'personal');
}
const shared=join(temp,'shared');
await mkdir(shared);
run('codex',shared);run('antigravity',shared,'--check');run('claude',shared);
const manual=join(temp,'manual'),dest=join(manual,'.agents','skills','web-reframe');
await cp(source,dest,{recursive:true});run('codex',manual,'--check');
await writeFile(join(dest,'local-notes.txt'),'private');assert.throws(()=>run('codex',manual));
assert.throws(()=>run('codex',source));assert.throws(()=>run('bad',shared));
assert.throws(()=>run('codex',shared,'--force'));
const absent=join(temp,'missing');assert.throws(()=>run('claude',absent));await missing(absent);
const linked=join(temp,'linked'),other=join(temp,'elsewhere');
await mkdir(linked);await mkdir(other);
await symlink(other,join(linked,'.agents'),process.platform==='win32'?'junction':'dir');
try{assert.throws(()=>run('codex',linked));assert.deepEqual(await readdir(other),[])}
finally{await unlink(join(linked,'.agents'))}
console.log('Isolated personal installs and edit protection passed');
console.log('Project install, manual copies, shared paths, existing edits, offline helper and link checks passed');
}finally{await rm(temp,{recursive:true,force:true})}
