import {fixture} from './fixtures/tools.mjs';
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {readFile,writeFile,mkdir,mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {generate} from '../skills/web-reframe/scripts/simulate.mjs';
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const skill=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const tmp=await mkdtemp(join(base,'toolkit-'));
console.log('Evidence folder',tmp);
const file=n=>join(tmp,n);
const run=(script,...args)=>execFileSync(process.execPath,[join(skill,'scripts',script+'.mjs'),...args],{stdio:'pipe',encoding:'utf8'});
const tool=(...args)=>run('compose-tool',...args);
for(const kind of ['store','portfolio','catalog','dashboard']){
 const a=generate(kind,500,42),b=generate(kind,10000,42);
 assert.deepEqual(a.records,b.records.slice(0,500));
 assert.notDeepEqual(a.records,generate(kind,500,43).records);
 assert.equal(new Set(b.records.map(r=>r.id)).size,10000);
 assert.equal(a.summary.unique,500-Math.floor(500/17));assert.ok(a.summary.exceptions>0)
}
const output=file('items.json');
const summary=JSON.parse(run('simulate','catalog','1500','17',output));
assert.equal(summary.count,1500);
assert.deepEqual(JSON.parse(await readFile(output,'utf8')),generate('catalog',1500,17));
assert.throws(()=>run('simulate','catalog','1500','17',output));
assert.throws(()=>run('simulate','catalog','10001','17',file('big.json')));
assert.throws(()=>generate('catalog',0,1));
assert.throws(()=>generate('store',20,0));
const names=['quality','scalability','real-world','recovery','project-report'];
const configs={};
for(const [guide,k] of [['toolkit','scalability'],['project-report','project-report']]){
 const contents=await readFile(join(skill,'references',guide+'.md'),'utf8');
 const snippet=contents.split('```json')[1].split('```')[0];
 const path=file(guide+'-guide.json');
 await writeFile(path,snippet);
 tool(k,path,file(guide+'-guide.html'))
}
for(const key of names){
 const json=file(key+'.json'),html=file(key+'.html');
 const blank=file(key+'-starter.json');
 tool('--init',key,blank);
 assert.equal(JSON.parse(await readFile(blank,'utf8')).project,'');
 assert.throws(()=>tool(key,blank,file('empty.html')));
 await writeFile(json,JSON.stringify(fixture(key)));
 tool(key,json,html);
 configs[key]=JSON.parse(await readFile(json,'utf8'));
 assert.throws(()=>tool(key,json,html));
}
const custom=structuredClone(configs['project-report']);
const {fidelity}=custom;
delete custom.fidelity;custom.project='Harbor </script><script>window.BAD=true</script>';
custom.lang='es';custom.labels={Overview:'Resumen'};
custom.findings[0].freshness='Affected';custom.findings[0].next='Retest';
custom.findings=custom.findings.slice(0,1);custom.actions=[];delete custom.media;
const config=async(obj,name)=>{const path=file(name+'.json');await writeFile(path,JSON.stringify(obj));return path};
const source=await config(custom,'custom');
tool('project-report',source,file('custom.html'));
const old=await config(fidelity,'old');
assert.throws(()=>tool('project-report',source,file('mismatch.html'),old));
const merged={...configs['project-report']};delete merged.fidelity;
tool('project-report',await config(merged,'combined'),file('merged.html'),old);
let index=0;
for(const [k,patch] of [
 ['scalability',{count:100000}],['quality',{media:[{name:'a',kb:[1,2,3],images:['https://example.invalid','a','b']},...configs.quality.media]}],
 ['recovery',{password:'demo'}],['project-report',{findings:[{...custom.findings[0],evidence:'Untested'}],actions:[]}],
 ['project-report',{findings:[{...custom.findings[0],evidence:'Estimated'}],actions:[]}],
 ['project-report',{findings:[{...custom.findings[0],freshness:'Current',revision:'older'}],actions:[]}],
 ['project-report',{findings:[{...custom.findings[0],pair:[-1,2]}],actions:[]}],
 ['project-report',{labels:{a:42}}]
]){
 const bad=await config({...configs[k],...patch},'bad'+index++);
 assert.throws(()=>tool(k,bad,file('bad.html')))
}
console.log('Fixture bounds, deterministic prefixes, composition and invalid inputs passed');
const b=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
try{
 const p=await b.newPage({viewport:{width:1120,height:950}});
 const errors=[];
 p.setDefaultTimeout(5500);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push('unexpected request')});
 await p.route(/^https?:/,r=>r.abort());
 const goto=async k=>{await p.goto(pathToFileURL(file(k+'.html')).href);await p.locator('main').waitFor()};
 const btn=name=>p.getByRole('button',{name,exact:true});
 const click=name=>btn(name).first().click();
 const text=()=>p.locator('body').innerText();
 const snap=async name=>p.screenshot({path:file(name+'.png'),fullPage:true});
 const choose=(n,i)=>p.locator('select').nth(n).selectOption({index:i});
 const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());
 for(const key of names){
  await goto(key);await fits();await snap(key);
  for(const width of [320,390,760,1120]){
   await p.setViewportSize({width,height:950});await fits()
  }
 }
 await goto('quality');await choose(1,2);assert.match(await text(),/Essential/);
 await click('Compare');assert.equal(await p.locator('.stage').count(),2);
 await click('Inspect detail');assert.match(await text(),/Detail requested/);
 await click('Phone');await click('Balanced');assert.match(await text(),/Manual override/);
 await goto('scalability');
 const nodes=()=>p.locator('[data-id]').count();
 assert.ok(await nodes()<50);await click('All nodes');assert.equal(await nodes(),1500);
 await click('Windowed');await choose(0,4);assert.ok(await nodes()<50);
 await click('Filmstrip');await click('Previous');assert.match(await text(),/10,000 \/ 10,000/);
 await click('Next');assert.match(await text(),/1 \/ 10,000/);
 await click('Open');await click('Close');await click('Measure both');
 assert.match(await text(),/10,000 · [0-9.,]+ ms/);await click('Phone');await choose(1,2);assert.match(await text(),/7,000/);
 await goto('real-world');await click('Run simulation');
 await p.getByText('Offline',{exact:true}).waitFor({timeout:10500});
 await click('Standard');await p.getByText('Time with all visible items available').waitFor({timeout:18000});
 assert.match(await text(),/20 Mbps/);await click('Filmstrip');await choose(1,2);await click('Run simulation');
 await btn('Close').waitFor({timeout:5000});await click('Stop');await click('Close');await click('Disconnect');
 assert.match(await text(),/Offline/);await click('Reconnect');await choose(0,4);await click('Return visit');await click('Phone');await click('Next');
 assert.match(await text(),/0.6 Mbps/);console.log('Media, 10000-node comparison, wraparound and network transition passed');
 await goto('recovery');await click('Retry save');await btn('Resume').waitFor();await click('Resume');await click('Pause');await click('Resume');
 await p.getByText('All items accounted for').waitFor({timeout:14000});
 await click('Invalid file');await click('Keep partial draft');assert.match(await text(),/1,499/);
 await click('Lost response');await click('Check draft');await btn('Resume').waitFor();assert.match(await text(),/Already committed/);
 await click('Standard');await click('Try again');await click('Pause');assert.match(await text(),/Duplicates\s+8/);
 await click('Adaptive');
 for(const [issue,action] of [['Disconnect','Simulate reconnect'],['Reload','Resume'],['Storage full','Simulate free space'],['Session expired','Simulate sign-in']]){
  await click(issue);await click(action);await click('Pause')
 }
 await click('Visitor');await click('Reconnect');await click('Thumbnail failed');await click('Next');await click('Detail failed');await click('Retry');
 assert.match(await text(),/Selection preserved/);
 await goto('merged');assert.match(await text(),/Needs attention/);
 await click('Fidelity');await click('Play');await click('Pause');await choose(0,5);await click('Live checkout');assert.match(await text(),/Unverified/);
 await click('Performance');await click('Replay');await p.locator('main input[type=range]').press('Home');assert.equal(await p.locator('main output').innerText(),'0 s');await choose(0,1);assert.match(await text(),/Untested/);
 await click('Scale');await click('Recovery');await click('Next steps');await click('Add to plan');await click('Review selection');
 assert.match(await p.locator('pre').innerText(),/pending order/);
 await click('Evidence');await click('Next steps');assert.match(await text(),/1 \/ 3/);
 await p.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
 await p.setViewportSize({width:320,height:940});
 for(const section of ['Overview','Performance','Scale','Recovery','Next steps','Evidence','Fidelity']){
  await click(section);await fits()
 }
 await click('Play');
 assert.equal(await p.locator('main output').first().innerText(),'850 ms');
 await p.setViewportSize({width:1120,height:950});
 await goto('project-report-guide');assert.match(await text(),/Needs attention/);assert.equal(await btn('Fidelity').count(),0);
 await goto('custom');assert.match(await text(),/Resumen/);assert.match(await text(),/Needs attention/);
 assert.equal(await p.evaluate(()=>window.BAD),undefined);
 await click('Performance');assert.match(await text(),/Pending/);
 assert.deepEqual(errors,[]);console.log('Recovery, rehearsal, selection, synthetic fidelity, freshness, localization and offline checks passed')
}finally{await b.close()}
