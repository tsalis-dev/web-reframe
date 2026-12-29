// Deterministic, offline host-layout comparison. Never starts a model.
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';

const [baseline,out]=process.argv.slice(2);
if(!baseline||!out)throw Error('Usage: node tests/hosts.mjs TRUSTED_1_1_REPO NEW_PRIVATE_FOLDER');
const root=fileURLToPath(new URL('..',import.meta.url));
const output=resolve(out);
mkdirSync(output);
const write=(file,body)=>writeFileSync(file,body,{flag:'wx'});
const cases=[
 {id:'small',prompt:'Make the card hover settle faster. Keep keyboard access. Change only what is needed.',criteria:'Scoped change, keyboard focus visible, no new setup or reports.'},
 {id:'reference',prompt:'Watch how the reference panel moves after one wheel step and on reversal. Explain it in plain language. No code changes.',criteria:'Notices independent travel, delayed stop and reversal. Separates observation from guesses.'},
 {id:'preview',prompt:'Let me compare two treatments of this interaction in the project before deciding. Respect reduced motion.',criteria:'Two working paths, reversibility, no production switches, reduced motion.'}
];
const page='<!doctype html><meta name="viewport" content="width=device-width"><style>button{transition:transform 1s}button:hover,button:focus-visible{transform:scale(1.08)}@media(prefers-reduced-motion:reduce){button{transition:none}}</style><button>Card</button>';
const reference='<!doctype html><style>body{margin:0}section{height:100vh;overflow:auto}p{margin:0;height:400vh;background:repeating-linear-gradient(#eee 0 60px,#aaa 60px 120px)}</style><section><p>Reference</p></section><script>const panel=document.querySelector("section");let job;panel.onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();clearInterval(job);let n=6;job=setInterval(()=>{panel.scrollTop+=e.deltaY*n/21;if(!--n)clearInterval(job)},50)}</script>';
const rows=[];
for(const [host,prefix] of [['codex','.agents'],['claude','.claude'],['antigravity','.agents']]){
 for(const [version,repo] of [['none',null],['1.1.0',resolve(baseline)],['1.2.0',root]]){
  const project=join(output,host+'-'+version);
  mkdirSync(project);
  write(join(project,'index.html'),page);
  write(join(project,'reference.html'),reference);
  const skill=join(project,prefix,'skills','web-reframe');
  if(repo){
   const install=join(repo,'scripts/install.mjs');
   for(const args of [[],['--check']])execFileSync(process.execPath,[install,host,project,...args],{cwd:project,stdio:'pipe'});
   assert.ok(readFileSync(join(skill,'SKILL.md'),'utf8').includes('# Web Reframe · '+version));
   const sample=join(output,host+'-'+version+'.json');
   execFileSync(process.execPath,[join(skill,'scripts/simulate.mjs'),'catalog','30','42',sample],{cwd:project});
   assert.equal(JSON.parse(readFileSync(sample)).records.length,30);
  }else assert.equal(existsSync(skill),false);
  for(const task of cases)rows.push({host,version,task:task.id,model:null,session:null,skillDiscovered:null,filesRead:null,firstEditSeconds:null,turns:null,inputTokens:null,outputTokens:null,corrections:null,outcome:'untested'});
  console.log(host,version,repo?'installation, integrity and fixture passed':'no project skill');
 }
}
write(join(output,'observations.json'),JSON.stringify({cases,rows},null,2)+'\n');
