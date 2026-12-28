// Node built-ins only. Reads one JSON file and the bundled shell. Never runs project code.
import {readFile,writeFile,stat} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Buffer} from 'node:buffer';

const statuses=['Verified','Mismatch','Needs Review','Unverified'];
const evidence=['Measured','Observation','User feedback','Simulation','Illustration','Unavailable'];
const kinds=['visual','motion','interaction','responsive','functional','experience','performance'];
const fail=message=>{throw new Error(message)};
function record(x,allowed,path){
 if(!x||typeof x!=='object'||Array.isArray(x))fail(path+' must be an object');
 for(const key of Object.keys(x))if(!allowed.split(' ').includes(key))fail(path+' has an unsupported field: '+key);
}
function phrase(x,path){
 if(typeof x!=='string'||!x.trim()||x.length>2500)fail('Missing or invalid '+path);
}
function list(x,path,max){
 if(!Array.isArray(x)||!x.length||x.length>max)fail(path+' needs 1–'+max+' items');
 return x;
}
function choice(x,values,path){if(!values.includes(x))fail('Invalid '+path)}
function distinct(items,key,path){
 if(new Set(items.map(o=>o[key])).size!==items.length)fail('Duplicate '+path);
}
export function validate(data){
 record(data,'schema project revision scope provenance checks','report');
 if(data.schema!==1)fail('Expected schema 1');
 for(const k of ['project','revision','scope','provenance'])phrase(data[k],k);
 const checks=list(data.checks,'checks',100);
 distinct(checks,'title','check title');
 for(const [i,c] of checks.entries()){
  const name='check '+(i+1);
  record(c,'title kind views',name);phrase(c.title,name+' title');choice(c.kind,kinds,'kind');
  list(c.views,'views',30);distinct(c.views,'label','view label');
  for(const v of c.views){
   record(v,'label status evidence action expected actual conditions source limit next metrics panels revision',name+' view');
   for(const k of ['label','action','expected','actual','conditions','source'])phrase(v[k],name+' '+k);
   for(const k of ['next','limit','revision'])if(k in v)phrase(v[k],k);
   choice(v.status,statuses,'status');choice(v.evidence,evidence,'evidence');
   if(v.status!=='Verified')phrase(v.next,'next action');
   if(['Unavailable','Illustration'].includes(v.evidence)&&v.status!=='Unverified')fail('Unavailable or illustrative evidence must stay Unverified');
   if(v.status==='Verified'&&v.revision&&v.revision!==data.revision)fail('Use a separate historical report for a verified older revision');
   if(['Simulation','User feedback'].includes(v.evidence))phrase(v.limit,'evidence limit');
   if(v.metrics)for(const pair of list(v.metrics,'metrics',12)){
    if(!Array.isArray(pair)||pair.length!==2)fail('Expected metric pair');
    pair.forEach(x=>phrase(x,'metric'));
   }
   if('panels' in v)for(const p of list(v.panels,'panels',2)){
    record(p,'label alt frames','panel');phrase(p.label,'panel label');phrase(p.alt,'image description');
    let last=-1;
    for(const f of list(p.frames,'frames',120)){
     record(f,'ms image','frame');
     if(!Number.isSafeInteger(f.ms)||f.ms<=last||f.ms>600000||(last===-1&&f.ms!==0))fail('Frames must start at zero and increase in milliseconds');
     last=f.ms;
     if(typeof f.image!=='string'||f.image.length>6000000)fail('Missing or oversized image');
     const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(f.image);
     if(!m)fail('Only embedded PNG, JPEG or WebP images are supported');
     const bytes=Buffer.from(m[2],'base64');
     const sig={png:'89504e470d0a1a0a',jpeg:'ffd8ff',webp:'52494646'}[m[1]];
     if(bytes.toString('base64')!==m[2]||!bytes.subarray(0,8).toString('hex').startsWith(sig)||(m[1]==='webp'&&bytes.toString('ascii',8,12)!=='WEBP'))fail('Invalid embedded image header');
    }
    if(last>0)phrase(v.limit,'replay limits');
   }
  }
 }
}
async function main(){
 const [input,output,...rest]=process.argv.slice(2);
 const extract=['--init','--extract'].includes(input);
 if(!input||!output||rest.length||(!extract&&extname(input).toLowerCase()!=='.json')||extname(output).toLowerCase()!==(extract?'.json':'.html'))
  fail('Usage: node compose-report.mjs checks.json review.html | --init checks.json');
 const shell=await readFile(new URL('../assets/templates/fidelity-report.html',import.meta.url),'utf8');
 const marker='<script type="application/json" id="evidence">';
 const start=shell.indexOf(marker),left=start+marker.length,right=shell.indexOf('</script>',left);
 if(start<0||right<left||shell.lastIndexOf(marker)!==start)fail('Missing or ambiguous report data block');
 if(extract){
  const seed={schema:1,project:'',revision:'',scope:'',provenance:'',checks:[]};
  await writeFile(output,JSON.stringify(seed,null,2)+'\n',{flag:'wx'});
  return;
 }
 const file=await stat(input);
 if(!file.isFile()||file.size>32*1024*1024)fail('Use a regular JSON file up to 32 MiB');
 const raw=await readFile(input,'utf8');
 const data=JSON.parse(raw.replace(/^\uFEFF/,''));
 validate(data);
 const safe=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
 const result=shell.slice(0,left)+safe+shell.slice(right);
 await writeFile(output,result,{flag:'wx'});
 console.log('Created',output,'with',data.checks.length,'checks');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)main().catch(error=>{
 console.error(error instanceof SyntaxError?'Could not parse the evidence JSON.':error.message);
 process.exitCode=1;
});
