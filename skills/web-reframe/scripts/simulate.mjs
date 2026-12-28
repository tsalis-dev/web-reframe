// Reproducible structural fixtures. No media, database or network access.
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export function generate(kind,count,seed){
 const nouns={portfolio:'Frame',catalog:'Blend',dashboard:'Reading',store:'Item'};
 if(!Object.hasOwn(nouns,kind)||!Number.isInteger(count)||count<1||count>10000||
    !Number.isInteger(seed)||seed<1||seed>=2147483647) throw Error('Invalid type, count or seed');
 let state=seed;
 const random=n=>(state=state*16807%2147483647)%n;
 const records=[];
 const unique=new Set();
 let estimatedBytes=0,exceptions=0;
 for(let id=1;id<=count;id++){
  const repeat=id%17===0;
  const contentKey=repeat?records[id-2].contentKey:id;
  const bytes=repeat?records[id-2].bytes:1000+random(kind==='dashboard'?5000:320000)*(id%23?1:6);
  const ratio=repeat?records[id-2].ratio:[.67,1,1.5,1.78][random(4)];
  const fault=id%97===0?'invalid':id%31===0?'transient':null;
  if(fault)exceptions++;
  if(!unique.has(contentKey))estimatedBytes+=bytes;
  unique.add(contentKey);
  records.push({id,contentKey,bytes,ratio,group:random(12),label:nouns[kind]+' '+id+(id%29?'':' · Limited seasonal collection from the northern valley'),fault});
 }
 return {schema:1,synthetic:true,kind,seed,summary:{count,unique:unique.size,exceptions,estimatedBytes},records};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 try{
  const [kind,n,seed,out,...extra]=process.argv.slice(2);
  if(extra.length||!out?.endsWith('.json')||!/^\d+$/.test(n)||!/^\d+$/.test(seed))throw Error('Usage: node simulate.mjs catalog 1500 42 fixture.json');
  const data=generate(kind,+n,+seed);
  await writeFile(out,JSON.stringify(data),{flag:'wx'});
  console.log(JSON.stringify({synthetic:true,kind,seed:+seed,...data.summary}));
 }catch(e){console.error(e.message);process.exitCode=1}
}
