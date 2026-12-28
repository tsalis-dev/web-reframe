// Compose locally from a trusted project adapter. No browser or package required.
import {readFile,writeFile} from 'node:fs/promises';
import {extname} from 'node:path';

const [input,output,...extra]=process.argv.slice(2);
const extract=['--init','--extract'].includes(input);
if(!input||!output||extra.length||extname(output).toLowerCase()!==(extract?'.js':'.html')){
  console.error('Usage: node compose-lab.mjs --init project.js | project.js preview.html');
  process.exit(2);
}
const template=await readFile(new URL('../assets/templates/direction-lab.html',import.meta.url),'utf8');
const start='// --- PROJECT START ---',end='// --- PROJECT END ---';
const head=template.indexOf(start),tail=template.indexOf(end);
if(head<0||tail<head||template.lastIndexOf(start)!==head||template.lastIndexOf(end)!==tail)
  throw Error('Cannot find the unique project block.');
const left=head+start.length;
let result;
if(extract){
  result=`// Complete the project identity, control definitions, directions and renderer before composing.
const project = {
 id:'', revision:'', name:'', task:'', count:1,
 shared:{}, pages:[{title:'',fields:{},directions:[],check:''}],
 css:'',
 scene(view){ throw Error('Supply the project renderer') }
};
`;
}else{
  const adapter=await readFile(input,'utf8');
  if(adapter.includes("throw Error('Supply the project renderer')"))
    throw Error('Complete the adapter with project directions and a renderer first.');
  if(!/\bconst\s+project\s*=/.test(adapter)||/<\s*\/?script\b|<!--/i.test(adapter)||adapter.includes(start)||adapter.includes(end))
    throw Error('Use a trusted const project declaration without script tags, HTML comments or block markers.');
  result=template.slice(0,left)+'\n'+adapter.trim()+'\n'+template.slice(tail);
}
await writeFile(output,result,{flag:'wx'});
console.log('Created',output);
