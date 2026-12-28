// Validate offline report behavior and data-only reuse in another domain.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const root=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const dir=await mkdtemp(join(base,'report-'));
console.log('Evidence folder',dir);
const file=name=>join(dir,name);
const compose=(...args)=>promisify(execFile)(process.execPath,[join(root,'scripts','compose-report.mjs'),...args]);
const shipped=join(root,'assets','fidelity-report.html');
await compose('--extract',file('example.json'));
await compose(file('example.json'),file('copy.html'));
assert.equal(await readFile(file('copy.html'),'utf8'),await readFile(shipped,'utf8'));
const report=JSON.parse(await readFile(file('example.json'),'utf8'));
const guide=await readFile(join(root,'references','fidelity-report.md'),'utf8');
const studio=JSON.parse(guide.split('```json')[1].split('```')[0]);
await writeFile(file('studio.json'),JSON.stringify(studio));
await compose(file('studio.json'),file('studio.html'));
await assert.rejects(compose(file('studio.json'),file('studio.html')),/EEXIST/);
assert.doesNotMatch(await readFile(file('studio.html'),'utf8'),/Sela|Kintamani|coffee-1|data:image\/jpeg;base64/);
const attempts=[
 [d=>d.schema=2,/schema/],
 [d=>d.checks[0].views[0].status='Verified',/Unverified/],
 [d=>d.checks[0].views[0].panels=[{label:'Test',alt:'Wrong',frames:[{ms:0,image:'https:\/\/invalid.invalid/a.png'}]}],/embedded/],
 [d=>d.checks[0].views[0].panels=[{label:'Test',alt:'Wrong',frames:[{ms:5,image:'x'}]}],/Frames/],
 [d=>d.checks[0].views[0].next='',/next/],
 [d=>d.checks[0].views[0].files=['.env'],/unsupported/],
 [d=>Object.assign(d.checks[0].views[0],{status:'Verified',evidence:'Observation',revision:'old'}),/historical/]
];
for(const [edit,reason] of attempts){
 const d=structuredClone(studio);edit(d);
 await writeFile(file('invalid.json'),JSON.stringify(d));
 await assert.rejects(compose(file('invalid.json'),file('invalid.html')),reason)
}
const text='</script><script>document.title="injected"</script>';
studio.checks[0].views.push({...studio.checks[0].views[0],label:'Return',status:'Mismatch',evidence:'Observation',actual:text,next:'Preserve the selected date.'});
await writeFile(file('literal.json'),JSON.stringify(studio));
await compose(file('literal.json'),file('literal.html'));
const browser=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
const errors=[];
try{
 const p=await browser.newPage();
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const q=s=>p.locator(s),nav=i=>q('nav button').nth(i).click();
 const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1));
 const goto=name=>p.goto(pathToFileURL(name).href);
 await goto(file('studio.html'));assert.equal(await q('#verdict').textContent(),'Unverified');
 assert.ok(await q('#panels').isHidden()&&await q('#views').isHidden());
 await goto(file('literal.html'));await q('#views button').last().click();
 assert.equal(await q('#actual').textContent(),text);assert.equal(await q('#verdict').textContent(),'Mismatch');
 assert.ok((await p.title()).includes('Arc Studio'));
 for(const width of [1140,760,390,320]){
  await p.setViewportSize({width,height:900});
  await p.emulateMedia({colorScheme:width===760?'dark':'light',reducedMotion:'no-preference'});
  await goto(shipped);
  assert.equal(await q('nav button').count(),report.checks.length);
  assert.equal(await q('#panels img').count(),2);
  if(width===1140||width===320)await p.screenshot({path:file(width+'.png'),fullPage:true});
  await q('input').focus();await p.keyboard.press('End');
  assert.equal(await q('input').inputValue(),'850');
  const indices=await q('img').evaluateAll(imgs=>imgs.map(o=>o.dataset.frame));
  assert.deepEqual(indices,report.checks[0].views[0].panels.map(v=>String(v.frames.length-1)));
  await q('#play').click();await p.waitForFunction(()=>document.querySelector('#play').textContent==='Pause');
  await nav(1);assert.ok(await q('#playback').isHidden());
  await nav(0);await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>document.querySelector('#play').textContent==='Step');
  await q('#play').click();assert.equal(await q('input').inputValue(),'50');
  for(const [i,c] of report.checks.entries()){
   await nav(i);
   for(const [j,v] of c.views.entries()){
    if(c.views.length>1)await q('#views button').nth(j).click();
    assert.equal(await q('#verdict').textContent(),v.status);
    assert.equal(await q('#actual').textContent(),v.actual);
    await fits();
    if(v.panels){
     await q('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
     const zoom=q('.shot button').first();await zoom.click();await fits();await zoom.click();
    }
    await q('summary').click();assert.ok((await q('#proof').textContent()).includes(v.source));
    await q('summary').click();assert.ok(await q('#warning').isHidden())
   }
  }
  console.log('Navigation, evidence, playback, reduced motion and responsive layout passed at',width)
 }
 assert.deepEqual(errors,[]);
 console.log('Offline composition, malformed data, stale revisions and literal notes passed.')
}finally{await browser.close()}
