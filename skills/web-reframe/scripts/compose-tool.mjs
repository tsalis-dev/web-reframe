// New-file-only offline assembler. Input contains data, never callbacks or URLs.
import {validateLaunch} from './launch.mjs';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {extname} from 'node:path';
import {validate as fidelity} from './compose-report.mjs';
const tools=['quality','scalability','real-world','recovery','project-report','launch'];
function requireValue(ok,hint){if(!ok)throw Error('Check '+hint)}
const pick=(v,items,name)=>requireValue(items.includes(v),name);
const obj=(v,name)=>requireValue(v&&typeof v==='object'&&!Array.isArray(v),name);
function fields(o,keys){
 obj(o,'record');
 for(const k of Object.keys(o))requireValue(keys.split(' ').includes(k),'supported fields');
}
function phrase(v,name){requireValue(typeof v==='string'&&v.trim()&&v.length<=2200,name)}
function phrases(o,keys){for(const k of keys.split(' '))phrase(o[k],k)}
const count=n=>Number.isSafeInteger(n)&&n>=30&&n<=10000;
function tuple(a,n,positive=false){
 requireValue(Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=1e9&&(!positive||v>0)),'numeric values')
}
function image(s){
 const m=typeof s==='string'&&/^data:image\/(jpeg|webp|png);base64,([A-Za-z0-9+/]+=*)$/.exec(s);
 requireValue(m&&s.length<=6e6,'embedded image');
 const bytes=Buffer.from(m[2],'base64');
 requireValue(bytes.toString('base64')===m[2]&&bytes.toString('hex',0,8).startsWith({jpeg:'ffd8ff',webp:'52494646',png:'89504e470d0a1a0a'}[m[1]])&&(m[1]!=='webp'||bytes.toString('ascii',8,12)==='WEBP'),'image format')
}
function validate(d,type){
 const project=type==='project-report',gallery=['real-world','scalability'].includes(type);
 fields(d,'schema tool project title scope notice lang labels'+(type==='launch'?' revision launch':' media')+(project?' revision findings actions summary fidelity launch':gallery?' layouts count sizes':type==='recovery'?' layouts count collection':''));
 requireValue(d.schema===2&&d.tool===type,'schema and tool');
 phrases(d,'project title scope notice lang');
 new Intl.NumberFormat(d.lang);
 if(d.labels!==undefined){
  obj(d.labels,'translations');
  for(const [k,v] of Object.entries(d.labels)){phrase(k,'key');phrase(v,'translation')}
 }
 if(type==='launch'||project&&'launch' in d){
  phrase(d.revision,'revision');
  const result=validateLaunch(d.launch,d.revision);
  if(type==='launch')return result;
 }
 if(!project||d.media!==undefined){
  requireValue(Array.isArray(d.media)&&d.media.length>=(project?1:3)&&d.media.length<=40,'sample count');
  for(const m of d.media){
   fields(m,'name kb images');phrase(m.name,'media name');tuple(m.kb,3,true);
   if('images' in m){requireValue(Array.isArray(m.images)&&m.images.length===3,'three images');m.images.forEach(image)}
  }
 }
 if(gallery||type==='recovery'){
  requireValue(count(d.count)&&Array.isArray(d.layouts)&&d.layouts.length===2,'count and layouts');
  d.layouts.forEach(n=>phrase(n,'layout'));
  if(gallery)requireValue(Array.isArray(d.sizes)&&d.sizes.length<=12&&d.sizes.every(count)&&d.sizes.includes(d.count),'sizes');
  else phrase(d.collection,'collection')
 }
 if(!project)return;
 phrases(d,'revision summary');
 if('fidelity' in d){
  fidelity(d.fidelity);
  requireValue(d.fidelity.project===d.project&&d.fidelity.revision===d.revision,'matching Fidelity project and revision')
 }
 const checks=new Set(d.fidelity?.checks.map(c=>c.title)||[]);
 requireValue(Array.isArray(d.findings)&&d.findings.length<=120&&(d.findings.length||checks.size),'report contents');
 for(const r of d.findings){
  fields(r,'title module priority result evidence freshness revision goal conditions actual impact source method limit next metric unit pair comparison change tradeoff');
  phrases(r,'title revision goal conditions actual impact source method limit');
  requireValue(!checks.has(r.title),'unique check titles');checks.add(r.title);
  pick(r.module,['Performance','Scale','Recovery'],'module');
  pick(r.priority,['Required','Preferred','Stretch'],'priority');
  pick(r.result,['Pass','Warning','Fail','Pending'],'result');
  pick(r.evidence,['Verified','Simulated','Estimated','Untested'],'evidence');
  pick(r.freshness,['Current','Affected','Stale','Superseded'],'freshness');
  if(r.freshness==='Current')requireValue(r.revision===d.revision,'current revision');
  if(r.evidence==='Untested')requireValue(r.result==='Pending'&&!('pair' in r),'untested outcome');
  if(r.evidence==='Estimated')requireValue(['Warning','Pending'].includes(r.result),'estimate cannot certify a pass');
  if(r.result!=='Pass'||r.freshness!=='Current')phrase(r.next,'next step');
  for(const k of ['next','change','tradeoff'])if(k in r)phrase(r[k],k);
  if('pair' in r){tuple(r.pair,2);phrases(r,'metric unit comparison')}
  else requireValue(!['metric','unit','comparison'].some(k=>k in r),'missing pair')
 }
 requireValue(Array.isArray(d.actions)&&d.actions.length<=60,'actions');
 for(const a of d.actions){
  fields(a,'title priority reason check cost visual');phrases(a,'title reason check cost visual');
  pick(a.priority,['Critical','Important','Recommended','Future'],'action priority');
  requireValue(checks.has(a.check),'linked check')
 }
}
const asset=path=>readFile(new URL('../assets/'+path,import.meta.url),'utf8');
async function json(path){
 requireValue(extname(path).toLowerCase()==='.json','JSON input');
 const file=await stat(path);
 requireValue(file.isFile()&&file.size<=32*1024*1024,'regular file under 32 MiB');
 return JSON.parse((await readFile(path,'utf8')).replace(/^\uFEFF/,''))
}
async function run(){
 const [a,b,out,legacy,...more]=process.argv.slice(2);
 if(a==='--summary'){
  requireValue(b&&!out,'--summary input.json');
  const d=await json(b);
  requireValue(['launch','project-report'].includes(d.tool)&&'launch' in d,'launch data');
  validate(d,d.tool);
  console.log(JSON.stringify(validateLaunch(d.launch,d.revision,d.findings),null,2));return;
 }
 const extract=['--init','--extract'].includes(a),tool=extract?b:a;
 if(!tools.includes(tool)||!b||!out||more.length||legacy&&(extract||tool!=='project-report'))throw Error('Usage: node compose-tool.mjs TOOL input.json output.html [fidelity.json] | --init TOOL project.json');
 requireValue(extname(out).toLowerCase()===(extract?'.json':'.html'),'output extension');
 if(extract){
  const seed={schema:2,tool,project:'',title:'',scope:'',notice:'',lang:'en'};
  if(tool==='launch')Object.assign(seed,{revision:'',launch:{}});
  else if(tool==='project-report')Object.assign(seed,{revision:'',summary:'',findings:[],actions:[]});
  else {
   seed.media=[];
   if(tool!=='quality')Object.assign(seed,{layouts:[],count:null},tool==='recovery'?{collection:''}:{sizes:[]});
  }
  await writeFile(out,JSON.stringify(seed,null,2)+'\n',{flag:'wx'});
  return;
 }
 const data=await json(b);
 if(legacy){requireValue(!('fidelity' in data),'duplicate Fidelity inputs');data.fidelity=await json(legacy)}
 validate(data,tool);
 const raw=JSON.stringify(data);
 requireValue(Buffer.byteLength(raw)<32*1024*1024,'combined data size');
 const core=await asset('shared/controls.js')+(data.launch?'\n'+(await asset('shared/launch.mjs')).replace(/^export /gm,'')+'\n'+await asset('shared/launch-view.js'):'')+(['scalability','real-world'].includes(tool)?'\n'+await asset('shared/collection.js'):'');
 const js=await asset('modules/'+tool+'.js'),style=await asset('shared/interface.css');
 const safe=raw.replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
 const text=(await asset('templates/frame.html')).replace('/*@style*/',()=>style).replace('/*@core*/',()=>core)
   .replace('/*@module*/',()=>js).replace('@config',()=>safe);
 await writeFile(out,text,{flag:'wx'});console.log('Created',tool,out)
}
run().catch(e=>{console.error(e instanceof SyntaxError?'Invalid JSON':e.message);process.exitCode=1});
