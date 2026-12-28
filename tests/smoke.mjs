// Run only in a trusted checkout with Playwright already present.
// The reference fixture is served on loopback and uses no external resources.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {readFile,mkdir,mkdtemp,stat} from 'node:fs/promises';
const run=promisify(execFile);
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const channel=process.env.WR_CHANNEL||undefined;
const args=channel?['--channel',channel]:[];
const root=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
const fixture=fileURLToPath(new URL('./fixtures/controls.js',import.meta.url));
const cli=join(root,'scripts','observe.mjs');
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const output=await mkdtemp(join(base,'web-reframe-'));
console.log('Evidence folder',output);
await run(process.execPath,[join(root,'scripts','compose-lab.mjs'),fixture,join(output,'fixture.html')]);
const lab=pathToFileURL(join(output,'fixture.html')).href;
const info=JSON.parse((await run(process.execPath,[cli,'check'])).stdout);
assert.equal(info.browser,'unverified');
assert.equal(info.installs,0);
await assert.rejects(run(process.execPath,[cli,'capture','file:///no','denied-test']));
await assert.rejects(run(process.execPath,[cli,'motion','file:///no','denied-test']),/HTTP/);
await assert.rejects(run(process.execPath,[cli,'motion','http://localhost/','denied-test','--hover','a']),/both/);
const probe=JSON.parse((await run(process.execPath,[cli,'probe',...args])).stdout);
assert.equal(probe.localClick,true);
const browser=await pw.chromium.launch({headless:true,channel});
try{
 const errors=[];
 for(const width of [1280,960,390,320]){
  const page=await browser.newPage({viewport:{width,height:960}});
  page.setDefaultTimeout(5500);page.on('pageerror',err=>errors.push(err.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')});
  await page.goto(lab);
  const button=name=>page.getByRole('button',{name,exact:true});
  for(const [n,tab] of ['Forward','Cycle','Direct'].entries()){
    await button(tab).click();
    if(n===2)await button('Pick 2').click();
    else if(n===0)await button('Next item').click();
    else {await button('Previous item').click();await button('Next item').click()}
    assert.equal(await page.locator('.frame').last().locator('.name').textContent(),'Item B');
    await page.locator('#stage').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));
    await page.waitForFunction(()=>document.querySelectorAll('.frame').length===1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow '+width);
    const fits=await page.locator('#stage').evaluate(el=>{
      const box=el.getBoundingClientRect();
      return [...el.querySelectorAll('button,.name,.taste')].every(child=>{
       const r=child.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1&&r.bottom<=box.bottom+1&&r.top>=box.top-1
      })
    });
    assert.ok(fits,'stage overflow '+width+' '+tab);
    if(width===1280||width===320)await page.screenshot({path:join(output,width+'-'+n+'.png'),fullPage:true});
  }
  await page.locator('#palette').selectOption({label:'Alternate'});
  await page.locator('#motion').selectOption({label:'Slide'});
  await page.locator('#speed').selectOption({label:'Fast'});
  await page.locator('#more summary').click();
  await page.locator('#next').selectOption({label:'Inspect selection'});
  await page.locator('#notes').fill('Keep buttons stable <test>');
  await button('Save direction').click();
  await button('View brief').click();
  const snapshot=await page.locator('#summary').inputValue();
  for(const field of ['Direct','Alternate','Slide','Fast','Inspect selection','Keep buttons stable <test>'])assert.ok(snapshot.includes(field));
  await button('Forward').click();
  assert.equal(await page.locator('#summary').inputValue(),snapshot);
  const downloadEvent=page.waitForEvent('download');
  await button('Download brief').click();
  const download=await downloadEvent;
  const saved=await readFile(await download.path(),'utf8');
  assert.ok(saved.startsWith(snapshot.replace('<test>','&lt;test&gt;')+'\n\n<!-- WR6:'));
  assert.doesNotMatch(snapshot,/\d+\s*ms|WR6:/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await button('Direct').click();
  await button('Pick 1').click();
  await button('Pick 3').click();
  assert.equal(await page.locator('#stage').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  assert.equal(await page.locator('.frame .name').textContent(),'Item C');
  await page.close();
  console.log('Preview, mix, draft, download and reduced motion passed at',width);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
const server=createServer((req,res)=>{
 res.setHeader('Content-Type','text/html');
 if(req.url==='/motion'){
  res.end(`<!doctype html><style>
    body{height:4000px;margin:0}main{margin-top:900px}
    article{height:70px}aside{position:fixed;right:5px;top:5px;opacity:0;pointer-events:none}
    main:hover aside{opacity:1}
   </style><main><article>First</article><article>Second</article><aside>Preview</aside></main>
   <script>
    let timer;
    addEventListener('wheel',e=>{
      e.preventDefault();
      clearInterval(timer);
      let steps=6;
      timer=setInterval(()=>{
        window.scrollBy(0,e.deltaY/6);
        if(!--steps) clearInterval(timer);
      },45);
    },{passive:false});
   </script>`);
  return;
 }
 if(req.url==='/locked'){
  res.end('<!doctype html><style>body{overflow:hidden;height:3000px}</style>Locked');
  return;
 }
 res.end('<!doctype html><style>body{height:4000px;margin:0;background:linear-gradient(sandYBrown,teal)}h1{position:sticky;top:0;margin:0}</style><h1>Still here</h1>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const path=join(output,'capture');
 const target='http://127.0.0.1:'+server.address().port+'/';
 const cmd=[cli,'capture',target,path,'--selector','h1','--step','315',...args];
 await run(process.execPath,cmd);
 const data=JSON.parse(await readFile(join(path,'samples.json'),'utf8'));
 assert.deepEqual(data.rows.map(r=>r.later.scrollY),[0,315,630,315,0]);
 for(const r of data.rows){
   assert.equal(r.later.element.top,0);
   assert.ok((await stat(join(path,r.image))).size>500);
 }
 await assert.rejects(run(process.execPath,cmd),/EEXIST/);
 console.log('Capture, reverse scroll, sticky geometry and overwrite protection passed.');
 async function measure(label,route,...extra){
   const out=join(output,label);
   await run(process.execPath,[cli,'motion',target+route,out,'--duration','1100','--wait','150',...args,...extra]);
   const result=JSON.parse(await readFile(join(out,'motion.json'),'utf8'));
   assert.deepEqual(result.wheel.map(w=>w.events.map(e=>e.deltaY)),[[120],[-120],[120,-120]]);
   assert.equal(result.wheel[2].summary.t90Ms,null);
   return result;
 }
 const native=await measure('native','','--selector','h1');
 assert.equal(native.wheel[0].before.y,0);
 assert.equal(native.wheel[0].summary.dy,120);
 assert.equal(native.wheel[0].frames.at(-1).element.rect[1],0);
 const gradual=await measure('gradual','motion','--hover','article','--preview','aside');
 const [down,up]=gradual.wheel;
 assert.equal(down.summary.dy,120);
 assert.equal(up.summary.dy,-120);
 assert.ok(down.summary.positionsY>2 && down.summary.lastChangeMs>0);
 assert.ok(up.summary.positionsY>2 && up.summary.quietEnd);
 assert.deepEqual(gradual.hover.map(t=>t.action),['enter','move-and-hold','switch','return-briefly','switch-again','leave']);
 assert.ok(gradual.hover.every(t=>t.hit));
 assert.equal(gradual.hover[0].before.element.opacity,0);
 assert.equal(gradual.hover[2].frames.at(-1).element.opacity,1);
 assert.equal(gradual.hover.at(-1).frames.at(-1).element.opacity,0);
 const locked=await measure('locked','locked','--selector','.absent');
 assert.ok(locked.wheel.every(t=>t.summary.positionsY===1 && t.summary.t90Ms===null && !t.before.element));
 console.log('Single step, gradual motion, reversal, hover switching and locked scroll passed.');
}finally{server.close()}
