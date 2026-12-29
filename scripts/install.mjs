// Offline project or personal installer. Use only with a trusted release and project.
import {readFile,lstat,realpath,mkdir,writeFile,readdir} from 'node:fs/promises';
import {homedir} from 'node:os';
import {resolve,join,relative,isAbsolute,sep,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const usage='node scripts/install.mjs <codex|claude|antigravity> (<existing-project>|--global) [--dry-run|--check]';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const root=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
const known=JSON.parse(await readFile(new URL('skill.json',import.meta.url),'utf8'));
async function type(path){
 try{
  const s=await lstat(path);
  if(s.isSymbolicLink())throw Error('Refusing a link at '+path);
  return s.isDirectory()?'dir':s.isFile()?'file':'other'
 }catch(e){if(e.code==='ENOENT')return 'absent';throw e}
}
async function verify(path){
 const files=new Map();
 async function walk(folder,prefix=''){
  for(const name of await readdir(folder)){
   const at=join(folder,name),key=prefix+name;
   if(await type(at)==='dir'){await walk(at,key+'/');continue}
   if(!Object.hasOwn(known.files,key)||await type(at)!=='file')throw Error('Unexpected file '+key);
   const bytes=await readFile(at);
   if(sha(bytes)!==known.files[key])throw Error('Content differs from release at '+key);
   files.set(key,bytes)
  }
 }
 await walk(path);
 for(const key of Object.keys(known.files))if(!files.has(key))throw Error('Missing '+key);
 return files
}
async function install(){
 const [host,path,mode,...extra]=process.argv.slice(2);
 if(!['codex','claude','antigravity'].includes(host)||!path||(path.startsWith('--')&&path!=='--global')||![undefined,'--dry-run','--check'].includes(mode)||extra.length)throw Error(usage);
 const personal=path==='--global';
 const dir=personal?homedir():resolve(path);
 if(await type(dir)!=='dir')throw Error('Choose an existing project folder');
 const project=await realpath(dir);
 const inside=relative(root,project);
 if(!inside||(!isAbsolute(inside)&&inside!=='..'&&!inside.startsWith('..'+sep)))throw Error('Choose your website project outside the skill');
 const parts=personal && host==='antigravity'?['.gemini','config']: [host==='claude'?'.claude':'.agents'];
 const parents=[];
 for(const part of [...parts,'skills'])parents.push(join(parents.at(-1)??project,part));
 const target=join(parents.at(-1),'web-reframe');
 for(const parent of parents)if(!['absent','dir'].includes(await type(parent)))throw Error('Expected directory '+parent);
 const state=await type(target);
 const label='Web Reframe '+known.version+' · '+target;
 if(mode==='--check'||state!=='absent'){
  if(state!=='dir')throw Error('Expected an installed directory at '+target);
  await verify(target);
  console.log('Verified existing copy. No changes. '+label);
  return;
 }
 if(await type(root)!=='dir')throw Error('Missing skill source');
 const files=await verify(root);
 if(mode==='--dry-run'){console.log('Would install '+files.size+' files. '+label);return}
 for(const parent of parents)if(await type(parent)==='absent')await mkdir(parent);
 await mkdir(target);
 // Write the entry point last so a failed copy stays undiscoverable.
 for(const [key,bytes] of [...files].sort(([a],[b])=>Number(a==='SKILL.md')-Number(b==='SKILL.md'))){
  const dest=join(target,key);
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,bytes,{flag:'wx'})
 }
 await verify(target);
 console.log('Installed and verified. '+label);
 const start=host==='codex'?'$web-reframe':host==='claude'?'/web-reframe':'“Use Web Reframe to study this reference.”';
 console.log((personal?'Reopen the host in a fresh session.':'Open the project in a fresh session.')+' Try '+start)
}
install().catch(e=>{console.error(e.message);console.error('Existing copies are never replaced. Review any partial installation manually.');process.exitCode=1});
