import {fixture} from './fixtures/tools.mjs';
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {readFile,writeFile,mkdir,mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {priceScenario,preflight} from '../skills/web-reframe/assets/shared/launch.mjs';
import {launch} from './launch-example.mjs';
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const skill=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const tmp=await mkdtemp(join(base,'launch-'));
console.log('Evidence folder',tmp);
const file=n=>join(tmp,n);
const tool=(...args)=>execFileSync(process.execPath,[join(skill,'scripts/compose-tool.mjs'),...args],{stdio:'pipe',encoding:'utf8'});
const summary=file=>JSON.parse(tool('--summary',file));
const put=async(name,data)=>{const f=file(name+'.json');await writeFile(f,JSON.stringify(data),{flag:'wx'});return f};
const extract=async kind=>{
 const json=file(kind+'.json'),html=file(kind+'.html');
 const blank=file(kind+'-starter.json');
 tool('--init',kind,blank);
 assert.equal(JSON.parse(await readFile(blank,'utf8')).project,'');
 assert.throws(()=>tool(kind,blank,file('empty.html')));
 await writeFile(json,JSON.stringify(fixture(kind)));
 tool(kind,json,html);
 assert.throws(()=>tool(kind,json,html));
 return JSON.parse(await readFile(json,'utf8'))
};
const data=await extract('launch'),report=await extract('project-report');
assert.deepEqual(data.launch,launch);assert.deepEqual(report.launch,launch);
assert.equal(summary(file('launch.json')).preflight,'Blocked');
const guide=await readFile(join(skill,'references/launch-report.md'),'utf8');
const input=JSON.parse(guide.split('```json')[1].split('```')[0]);
const guideJson=await put('guide',input);
assert.deepEqual(summary(guideJson).estimates[0].scenarios.map(s=>s.subtotal),[2,5]);
tool('launch',guideJson,file('guide.html'));
const meter=launch.costs.plans[1].meters[0];
const calc=(patch,base=0)=>priceScenario({base,meters:[{...meter,...patch}]},0);
for(const [used,fee] of [[0,0],[10,0],[10.01,3],[15,3],[15.001,6],[60,30]]){
 assert.equal(calc({usage:[used]}).subtotal,fee)
}
assert.equal(calc({usage:[.4],included:.1,block:.1}).subtotal,9);
assert.equal(calc({usage:[.400001],included:.1,block:.1}).subtotal,12);
assert.equal(calc({usage:[null]}).status,'Incomplete estimate');
assert.equal(calc({included:null}).status,'Incomplete estimate');
assert.equal(calc({},null).status,'Incomplete estimate');
assert.equal(calc({policy:'Unknown',usage:[11]}).status,'Incomplete estimate');
assert.equal(priceScenario(launch.costs.plans[0],1).status,'Capacity exceeded');
const check={...launch.audit.checks[0],evidence:'Verified'};
const audit={...launch.audit,complete:true,checks:[check]};
assert.equal(preflight(audit,'test-1'),'Required checks passed');
assert.equal(preflight({...audit,complete:false},'test-1'),'Partial audit');
for(const patch of [{freshness:'Stale'},{revision:'old'},{evidence:'Simulated'},{result:'Pending'}]){
 assert.equal(preflight({...audit,checks:[{...check,...patch}]},'test-1'),'Needs verification');
}
report.launch={audit};
const combined=await put('combined',report);
assert.equal(summary(combined).preflight,'Needs verification');
tool('project-report',combined,file('combined.html'));
delete report.launch;
tool('project-report',await put('legacy',report),file('legacy.html'));
let idx=0;
for(const bad of [d=>d.launch={},d=>d.launch.map[0].routes=[],d=>d.launch.audit.checks[0].evidence='Untested',
 d=>d.launch.audit.checks[1].revision='different',d=>d.launch.costs.plans[1].meters[0].block=0,
 d=>d.launch.costs.plans[0].meters[0].usage.pop(),d=>d.launch.costs.plans[1].base=-1,
 d=>d.launch.journey[0].callback='x',d=>d.launch.audit.complete='yes']){
 const invalid=structuredClone(data);bad(invalid);
 const name=await put('bad'+idx++,invalid);
 assert.throws(()=>tool('launch',name,file('reject.html')));
 assert.throws(()=>summary(name))
}
data.launch={journey:launch.journey};data.labels={'Offline rehearsal only. No action is sent.':'Simulasi lokal'};
data.lang='id';data.launch.journey[0].action='</script><script>window.BAD=1</script>';
tool('launch',await put('local',data),file('local.html'));
console.log('Costs, caps, missing inputs, preflight, report integration, backward compatibility and invalid data passed');
const b=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
try{
 const p=await b.newPage({viewport:{width:1080,height:940}});
 const errors=[];
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push('unexpected request')});
 await p.route(/^https?:/,r=>r.abort());
 const go=async k=>{await p.goto(pathToFileURL(file(k+'.html')).href);await p.locator('main').waitFor()};
 const btn=name=>p.getByRole('button',{name,exact:true});
 const click=name=>btn(name).click();
 const text=()=>p.locator('main').innerText();
 const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&Array.from(document.querySelectorAll('main *')).every(n=>n.scrollWidth<=n.clientWidth+2||n.clientWidth===0)),true);
 for(const width of [1080,760,390,320]){
  await p.setViewportSize({width,height:940});
  await p.emulateMedia({reducedMotion:width<400?'reduce':'no-preference',colorScheme:width<400?'dark':'light'});
  await go('launch');await click('Publish files');await click('Visit');
  await p.getByRole('button',{name:/Catalog view/}).press('Enter');
  assert.match(await text(),/Cart selections/);await fits();
  await click('Hosted catalog');await p.getByText('Migration',{exact:true}).click();await fits();
  await click('Compare');await fits();
  await click('Cost & growth');await click('Expected');
  assert.match(await text(),/Capacity exceeded/);assert.match(await text(),/2 GB/);assert.doesNotMatch(await text(),/Unknown/);assert.match(await text(),/5 credits/);await fits();
  if([1080,390].includes(width))await p.screenshot({path:file('cost-'+width+'.png'),fullPage:true});
  await click('Peak month');assert.match(await text(),/32 credits/);
  await click('Launch walkthrough');await click('Order');assert.match(await text(),/existing order/);await fits();
  await click('Release checks');await click('Open required');assert.doesNotMatch(await text(),/Sharing image/);
  assert.match(await text(),/Blocked/);await fits();
  await go('project-report');await p.locator('nav').getByText('Launch',{exact:true}).click();
  await click('Release checks');assert.match(await text(),/Retry after timeout/);await fits();
 }
 await go('legacy');assert.equal(await btn('Launch').count(),0);
 await go('combined');await click('Launch');assert.match(await text(),/Needs verification/);
 await go('guide');await click('Growth');assert.match(await text(),/5 credits/);
 await go('local');assert.match(await text(),/Simulasi lokal/);assert.equal(await p.evaluate(()=>window.BAD),undefined);
 assert.deepEqual(errors,[]);
 console.log('Offline maps, costs, walkthrough, checks, localization and responsive layout passed');
}finally{await b.close()}
