// Offline tests for the reusable shell, control behavior and a second project.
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
const controls=fileURLToPath(new URL('./fixtures/controls.js',import.meta.url));
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const dir=await mkdtemp(join(base,'lab-'));
console.log('Evidence folder',dir);
const compose=(...args)=>promisify(execFile)(process.execPath,[join(root,'scripts','compose-lab.mjs'),...args]);
const studio=fileURLToPath(new URL('./fixtures/studio.js',import.meta.url)),arc=join(dir,'studio.html');
const synthetic=join(dir,'synthetic.html');
await compose(controls,synthetic);
await compose(studio,arc);
await assert.rejects(compose(studio,arc),/EEXIST/);
assert.doesNotMatch(await readFile(arc,'utf8'),/Control test|Item B/i);
const adapter=join(dir,'sample.js');
await compose('--extract',adapter);
assert.match(await readFile(adapter,'utf8'),/directions:\[\]/);
await writeFile(join(dir,'invalid.js'),'const project={};</script>');
await assert.rejects(compose(join(dir,'invalid.js'),join(dir,'bad.html')),/script tags/);
const browser=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
const errors=[];
async function open(file,width=1200){
 const p=await browser.newPage({viewport:{width,height:930},hasTouch:true});
 p.setDefaultTimeout(3800);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 return p
}
try{
 let p=await open(synthetic);
 const q=s=>p.locator(s),value=k=>q('#'+k).inputValue(),click=k=>q('#'+k).click();
 const select=(k,s)=>q('#'+k).selectOption(s);
 const action=a=>q('#stage .frame:last-child [data-action="'+a+'"]');
 const name=()=>q('.frame:last-child .name').textContent();
 const tab=i=>q('#projectTabs button').nth(i).click();
 const wait=()=>p.waitForFunction(()=>document.querySelectorAll('.frame').length===1&&!document.querySelector('#stage').getAnimations({subtree:true}).length);
 const load=async buffer=>{await q('#file').setInputFiles({name:'draft.md',mimeType:'text/markdown',buffer})};
 const dump=async()=>{
  const event=p.waitForEvent('download');await click('download');
  return readFile(await (await event).path())
 };
 await q('[data-device="tablet"]').click();
 assert.ok((await q('#screen').boundingBox()).width<=650);
 await q('[data-device="desktop"]').click();
 await click('reject');await q('#notes').fill('Keep buttons <still>');await click('save');
 assert.match(await value('summary'),/None fit yet/);
 await tab(2);await action('pick1').tap();await select('motion','Slide');await click('lock-motion');
 await tab(0);assert.equal(await value('motion'),'Slide');assert.equal(await name(),'Item B');
 await action('open').focus();await p.keyboard.press('Enter');await wait();
 assert.equal(await value('motion'),'Focus');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'back');
 await click('lock-motion');await p.keyboard.press('Tab');await action('back').focus();await p.keyboard.press('Escape');await wait();
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'open');
 await q('#pins button').click();assert.match(await q('#warning').textContent(),/Item details/);
 await action('open').click();await click('lock-motion');await action('back').click();
 await q('#pins button').click();await click('undo');assert.match(await q('#pins').textContent(),/Apply everywhere/);
 await q('#pins button').click();await action('open').click();
 assert.equal(await value('motion'),'Slide');assert.ok(await q('#motion').isDisabled());
 await tab(1);await select('speed','Slow');await click('replay');
 assert.ok(await p.evaluate(()=>document.querySelector('#stage').getAnimations({subtree:true}).some(a=>a.effect.getTiming().duration===1350)));
 await click('save');await click('see');const buffer=await dump();
 await tab(0);await click('restore');assert.equal(await value('layout'),'Extended');
 await p.close();
 p=await open(synthetic,390);
 await load(buffer);await p.waitForFunction(()=>document.querySelector('#layout').value==='Extended');
 assert.equal(await value('speed'),'Slow');assert.equal(await name(),'Item B');
 assert.equal(await value('notes'),'Keep buttons <still>');assert.ok(await q('#motion').isDisabled());
 await wait();await p.screenshot({path:join(dir,'restored.png'),fullPage:true});
 const raw=buffer.toString(),payload=raw.match(/<!-- WR6:(\S+) -->/)[1];
 for(const edit of [x=>x.rev='old',x=>x.id='other',x=>x.item=99,x=>x.state.pages[1].values.speed='oops',x=>x.state.pages[0].values.motion='None']){
  const data=JSON.parse(decodeURIComponent(payload));edit(data);
  await load(Buffer.from(raw.replace(payload,encodeURIComponent(JSON.stringify(data)))));
  await q('#warning').waitFor();assert.equal(await value('layout'),'Extended');
  await click('lock-motion');await click('undo');
 }
 await action('back').click();await click('lock-motion');await select('motion','None');
 assert.ok(await q('#speed').isDisabled()&&await q('#replay').isDisabled());
 await tab(1);await q('[data-device="phone"]').click();await click('focus');assert.ok(await q('#mix').isHidden());await click('focus');
 await action('next').focus();await p.keyboard.press('ArrowRight');assert.equal(await name(),'Item C');
 await p.keyboard.press('ArrowLeft');assert.equal(await name(),'Item B');
 await wait();
 const session=await p.context().newCDPSession(p);
 const rect=await q('#stage').boundingBox();
 const y=rect.y+rect.height/2,x=rect.x+rect.width/2;
 for(const [type,dx] of [['touchStart',65],['touchMove',30],['touchMove',-65],['touchEnd',0]]){
  await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
 }
 // Touch delivery may lag behind the browser command. Wait for the selected object before testing settling.
 const settledItem=async expected=>{
  await p.waitForFunction(s=>document.querySelector('.frame:last-child .name')?.textContent===s,expected);
  await wait();assert.equal(await name(),expected)
 };
 await settledItem('Item C');
 await action('prev').tap();await settledItem('Item B');
 await p.evaluate(()=>{for(let i=0;i<12;i++)document.querySelectorAll('#projectTabs button')[i%3].click()});
 await wait();assert.equal(await value('layout'),'Direct');assert.equal(await name(),'Item B');
 await p.emulateMedia({reducedMotion:'reduce'});await q('#reduced').waitFor();
 assert.ok(await q('#speed').isDisabled()&&await q('#replay').isDisabled());
 await p.close();
 console.log('Direction locks, keyboard return, focus, undo, interruptions, reduced motion, restore and import checks passed.');
 for(const width of [1280,320]){
  p=await open(arc,width);
  assert.equal(await q('#palette').count(),0);assert.ok(await q('#next').isHidden());
  await click('lock-motion');await tab(1);assert.match(await q('#warning').textContent(),/no time axis/);
  assert.equal(await value('layout'),'Time');await click('lock-motion');await tab(1);
  await action('last').tap();await action('open').tap();await wait();
  assert.match(await q('#stage').textContent(),/18:00/);await action('back').tap();await wait();
  assert.match(await q('#stage').textContent(),/Evening flow/);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.screenshot({path:join(dir,'studio-'+width+'.png'),fullPage:true});
  await p.close()
 }
 assert.deepEqual(errors,[]);
 console.log('Second project, combinations, offline requests, composition and overwrite checks passed.');
}finally{await browser.close()}
