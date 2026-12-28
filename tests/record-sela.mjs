// Produce a fresh, local evidence file. Does not rewrite the packaged example.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const out=process.argv[2];
if(!out?.endsWith('.json')) throw Error('Provide a new .json output path.');
const lab=new URL('../skills/web-reframe/assets/direction-lab.html',import.meta.url).href;
const checks=[],errors=[];
const browser=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
const report={schema:1,project:'Sela',revision:'coffee-1',scope:'Direction Lab · Local demo',provenance:'Recorded example · '+(process.env.WR_CHANNEL||'Chromium')+' '+browser.version(),checks};
const source='tests/record-sela.mjs · Direction Lab coffee-1';
const common={status:'Verified',evidence:'Measured',source,conditions:'Desktop 1180 × 950 CSS pixels. Flavor finder with Sand and Slide.'};
const item=(title,kind,...views)=>checks.push({title,kind,views});
const photo=(label,alt,image)=>({label,alt,frames:[{ms:0,image}]});
try{
 async function setup(phone=false){
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1180,height:950},deviceScaleFactor:phone?1:0.55,hasTouch:phone,reducedMotion:'no-preference'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.goto(lab);
  const q=s=>page.locator(s);
  const action=a=>q('#stage .frame:last-child [data-action="'+a+'"]');
  const wait=()=>page.waitForFunction(()=>document.querySelectorAll('.frame').length===1&&!document.querySelector('#stage').getAnimations({subtree:true}).length);
  const capture=async()=> 'data:image/jpeg;base64,'+(await q('#stage').screenshot({type:'jpeg',quality:77,animations:'allow'})).toString('base64');
  await q('#projectTabs button').nth(2).click();
  for(const [k,v] of Object.entries({palette:'Sand',motion:'Slide',speed:'Fast'}))await q('#'+k).selectOption(v);
  await wait();
  return {page,q,action,wait,capture}
 }
 const {page:p,q,action,wait,capture}=await setup();
 const selected=async()=>q('.frame:last-child .name').textContent();
 const control=()=>action('pick1').boundingBox();
 const origin=await control();
 const motion=[];
 for(const [label,duration] of [['Normal',850],['Fast',400]]){
  await action('pick0').click();await q('#speed').selectOption(label);
  await wait();
  const start=await capture();
  const timings=await p.evaluate(()=>{
   document.querySelector('#stage [data-action=pick1]').click();
   const animations=document.querySelector('#stage').getAnimations({subtree:true});
   return animations.map(a=>{a.pause();a.currentTime=0;return a.effect.getTiming().duration});
  });
  assert.ok(timings.length&&timings.every(t=>t===duration));
  const frames=[{ms:0,image:start}];
  for(const ms of [50,100,150,200,300,400,550,700,850].filter(x=>x<=duration)){
   await p.evaluate(t=>document.querySelector('#stage').getAnimations({subtree:true}).forEach(a=>a.currentTime=t),ms);
   frames.push({ms,image:await capture()});
   assert.deepEqual(await control(),origin);
  }
  await p.evaluate(()=>document.querySelector('#stage').getAnimations({subtree:true}).forEach(a=>a.finish()));
  await wait();assert.equal(await selected(),'Kintamani');
  motion.push({label,alt:'Changing the selected coffee from Gayo to Kintamani at '+label+' tempo',frames});
 }
 item('Coffee switch','motion',{...common,label:'Tempo',action:'Select Fruit in Flavor finder at each tempo.',expected:'Fast shortens the slide without moving the Fruit button.',actual:'Both end on Kintamani. The Fruit button stays in the same place at every sample.',metrics:[['Normal','0.85 s'],['Fast','0.40 s']],limit:'Sampled on a paused timeline, starting just before input. Playback cannot establish live frame rate.',panels:motion});
 await p.evaluate(()=>{for(const i of [1,2,1])document.querySelector('#stage .frame:last-child [data-action=pick'+i+']').click()});
 await wait();assert.equal(await selected(),'Kintamani');
 const chosen=await capture();
 await action('open').focus();await p.keyboard.press('Enter');await wait();
 const detail=await capture();
 await p.keyboard.press('Escape');await wait();
 assert.equal(await selected(),'Kintamani');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'open');
 const returned=await capture();
 item('Explore and return','interaction',
  {...common,label:'Keyboard',action:'Open the coffee with Enter, then press Escape.',expected:'Keep the coffee and restore focus to Explore.',actual:'Kintamani stays selected and Explore receives keyboard focus.',panels:[photo('Details','Kintamani details',detail),photo('Back in Browse','Kintamani after Escape',returned)]},
  {...common,label:'Rapid input',action:'Activate Fruit, Spice and Fruit without waiting for transitions.',expected:'The last requested coffee wins without stale frames.',actual:'One frame remains and the selected coffee is Kintamani.',limit:'Consecutive scripted actions in one event loop turn.',panels:[photo('Final selection','Fruit selected',chosen)]});
 const phone=await setup(true);
 await phone.action('pick1').tap();await phone.wait();
 assert.equal(await phone.q('.frame .name').textContent(),'Kintamani');
 const small=await phone.capture();
 for(const test of [p,phone.page])assert.ok(await test.evaluate(()=>{
  const stage=document.querySelector('#stage').getBoundingClientRect();
  return document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#stage button')].every(b=>{
    const r=b.getBoundingClientRect();return r.top>=stage.top&&r.bottom<=stage.bottom&&r.left>=stage.left&&r.right<=stage.right
  });
 }));
 item('Screen fit','responsive',{...common,label:'Viewport',conditions:'Desktop 1180 × 950 and emulated touch 390 × 844. Stage captures only.',action:'Choose Fruit on both screens.',expected:'Show the same coffee and keep the controls inside the stage.',actual:'Both views show Kintamani. Button bounds fit and neither page overflows horizontally.',limit:'Phone emulation only. No claim about physical devices.',panels:[photo('Desktop','Kintamani at desktop width',chosen),photo('Phone width','Kintamani at phone width',small)]});
 await p.emulateMedia({reducedMotion:'reduce'});
 await q('#reduced').waitFor();await action('pick2').click();
 const count=await q('#stage').evaluate(el=>el.getAnimations({subtree:true}).length);
 assert.equal(count,0);assert.equal(await selected(),'Toraja');
 assert.ok(await q('#replay').isDisabled());
 item('Reduced motion','motion',{...common,label:'Reduced',conditions:'Desktop 1180 × 950. Reduced motion emulated.',action:'Choose Spice with reduced motion enabled.',expected:'Show Toraja immediately and disable Replay.',actual:'Toraja appears, the stage has no active animations and Replay is disabled.',panels:[photo('Spice selected','Toraja in Flavor finder',await capture())]});
 item('Art direction','visual',{...common,label:'Palette',status:'Needs Review',evidence:'Observation',action:'Review the Sand palette in Flavor finder.',expected:'The selection should feel distinctive without distracting from the coffee.',actual:'A dark outline marks the other options. Fruit has a dark fill and a check mark.',next:'Does this hierarchy suit the shop? Keep or revise the emphasis.',panels:[photo('Sand · Fruit','Kintamani on a warm neutral background',chosen)]});
 await q('#more summary').click();await q('#next').selectOption('Add to cart');
 await action('open').click();await wait();await action('demo').click();
 assert.match(await q('.sim').textContent(),/Demo cart.*Toraja/);
 const cart=await capture();
 assert.deepEqual(errors,[]);
 item('Cart boundary','functional',
  {...common,label:'Demo cart',evidence:'Simulation',action:'Choose Add to cart and try the local demo with Toraja.',expected:'Display a simulated cart with the selected coffee.',actual:'The local message shows one Toraja. No HTTP request was observed.',limit:'This check covers the demo message only.',panels:[photo('Local preview','Toraja in the demo cart',cart)]},
  {...common,label:'Live checkout',status:'Unverified',evidence:'Unavailable',action:'Complete a real purchase.',expected:'An authorized store would confirm the order.',actual:'No live store is connected to this demo.',next:'Confirm the intended integration and authority before any live action.'});
 await writeFile(out,JSON.stringify(report)+'\n',{flag:'wx'});
 console.log('Recorded',checks.length,'Sela checks in',out);
}finally{await browser.close()}
