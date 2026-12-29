#!/usr/bin/env node
// Optional evidence collector. No package runner, configuration changes or persisted profile.
import { createRequire } from 'node:module';
import { join,resolve } from 'node:path';
import { mkdir,writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { measureMotion } from './motion.mjs';
let req;
const locate=()=>{
  for (const pkg of ['playwright','@playwright/test']) {
    try { return {pkg,entry:req.resolve(pkg)} } catch {}
  }
  return null;
};
const print=x=>console.log(JSON.stringify(x,null,2));
const options=Object.fromEntries(['channel','selector','width','height','step','wait','delta','duration','hover','preview','axis','scroller','ready','playwright-dir'].map(key=>[key,{type:'string'}]));
function number(value,min,max,key){
  const n=Number(value);
  if(!Number.isInteger(n)||n<min||n>max)throw Error(key+' must be an integer from '+min+' to '+max);
  return n;
}
async function waitForScene(page,ready){
  // Bounded heuristic. Do not click through dialogs, consent screens or logins.
  const handle=await page.waitForFunction(css=>{
    const visible=el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return r.width>0 && r.height>0 && s.visibility==='visible' && +s.opacity>0;
    };
    if(document.readyState!=='complete'||document.fonts?.status==='loading')return false;
    if(css){
      const el=document.querySelector(css);
      if(!el||!visible(el))return false;
      const b=el.getBoundingClientRect();
      const left=Math.max(0,b.left),right=Math.min(innerWidth,b.right);
      const top=Math.max(0,b.top),bottom=Math.min(innerHeight,b.bottom);
      if(right<=left||bottom<=top)return false;
      if(!el.contains(document.elementFromPoint(left+(right-left)/2,top+(bottom-top)/2)))return false;
    }
    return !Array.from(document.querySelectorAll('[aria-busy="true"],[role="progressbar"],.preloader,#preloader,.loading-screen')).some(el=>{
      const r=el.getBoundingClientRect();
      return visible(el)&&r.left<=innerWidth/2&&r.right>=innerWidth/2&&r.top<=innerHeight/2&&r.bottom>=innerHeight/2;
    });
  },ready||null,{timeout:5000,polling:100}).catch(e=>{
    if(e.name!=='TimeoutError')throw e;
    return null;
  });
  await handle?.dispose();
  return {ready:Boolean(handle),check:ready?'visible target and page':'page, fonts and common loaders'};
}

async function run(){
  const {values:v,positionals:p}=parseArgs({options,allowPositionals:true});
  const [action,url,folder]=p;
  req=createRequire(join(resolve(v['playwright-dir']||process.cwd()),'workspace.cjs'));
  if(v.axis&&!['x','y'].includes(v.axis))throw Error('Use --axis x or y');
  if(action==='check'&&p.length===1){
    print({node:process.version,package:locate()?.pkg??null,browser:'unverified',nativeTools:'unknown',installs:0});
    return;
  }
  if(!((action==='probe'&&p.length===1)||(['capture','motion'].includes(action)&&p.length===3&&folder))){
    throw Error('Usage: observe.mjs check | probe | capture URL NEW_FOLDER [--step N] | motion URL NEW_FOLDER [--delta N --duration MS --hover CSS --preview CSS]. Options: --playwright-dir DIR --ready CSS --scroller CSS --axis x|y. Page options: --selector CSS --width N --height N --wait MS --channel chrome|msedge');
  }
  if(v.channel && !['chrome','msedge'].includes(v.channel))throw Error('Unsupported channel');
  const viewport={width:number(v.width??1366,320,2560,'width'),height:number(v.height??850,320,1800,'height')};
  const step=number(v.step??Math.round(viewport.height*.55),1,5000,'step');
  const wait=number(v.wait??700,0,60000,'wait');
  const delta=number(v.delta??120,1,2000,'delta');
  const duration=number(v.duration??1400,600,6000,'duration');
  if(action!=='motion' && ['delta','duration','hover','preview','axis','scroller'].some(k=>k in v))throw Error('Use motion for wheel or hover measurements.');
  if(action==='motion' && v.step)throw Error('Use --delta for wheel input.');
  if(!!v.hover!==!!v.preview)throw Error('Supply both --hover and --preview CSS selectors.');
  if(action!=='probe'){
    const dest=new URL(url);
    if(!['https:','http:'].includes(dest.protocol)||dest.username||dest.password)throw Error('Use an authorized HTTP(S) page without embedded credentials.');
  }
  const found=locate();
  if(!found)throw Error('No local Playwright package resolved. Check existing browser tools or use supplied evidence. Nothing installed.');
  const {chromium}=req(found.entry);
  const browser=await chromium.launch({headless:true,channel:v.channel,timeout:18000,args:['--mute-audio']});
  try {
    const context=await browser.newContext({viewport,acceptDownloads:false,serviceWorkers:'block',permissions:[]});
    const page=await context.newPage();
    page.setDefaultTimeout(6500);
    if(action==='probe'){
      await page.setContent('<button onclick="this.textContent=42">Test</button>');
      await page.getByRole('button').click();
      if(await page.locator('button').textContent()!=='42')throw Error('Interaction check failed');
      print({browser:browser.version(),channel:v.channel||'chromium',localClick:true,referenceAccess:'untested'});
      return;
    }
    const out=resolve(folder);
    await mkdir(out,{recursive:false});
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:22000});
    if(!response?.ok())throw Error('Page unavailable, HTTP '+response?.status()+'. Check access before retrying.');
    await page.waitForTimeout(wait);
    const readiness=await waitForScene(page,v.ready);
    if(action==='motion'){
      const report=await measureMotion(page,{viewport,wait,delta,duration,axis:v.axis||"y",scroller:v.scroller,selector:v.selector,hover:v.hover,preview:v.preview});
      report.readiness=readiness;
      if(!readiness.ready){
        report.partial=true;
        report.issues.push('Page readiness uncertain. Check the intro and retry with --ready.');
        for(const {summary} of report.wheel)if(summary.confidence==='observed')summary.confidence='limited';
      }
      report.browser=browser.version();
      report.channel=v.channel||'chromium';
      await writeFile(join(out,'motion.json'),JSON.stringify(report),{flag:'wx'});
      print({folder:out,readiness,partial:report.partial,issues:report.issues,wheel:report.wheel.map(t=>t.summary),hover:report.hover?.map(t=>[t.action,t.hit])});
      return;
    }
    const selector=v.selector||'body';
    const rows=[];
    for(const [label,y] of [['start',0],['partial',step],['further',step*2],['reverse',step],['return',0]]){
      await page.evaluate(top=>window.scrollTo({top,behavior:'instant'}),y);
      const state=()=>page.evaluate(css=>{
        const el=document.querySelector(css);
        let result={timeMs:Math.round(performance.now()),scrollY:window.scrollY,documentHeight:document.documentElement.scrollHeight,element:null};
        if(el){
          const r=el.getBoundingClientRect(),s=getComputedStyle(el);
          result.element={left:r.left,top:r.top,width:r.width,height:r.height,position:s.position,opacity:s.opacity,transform:s.transform,cssTransition:s.transitionDuration};
        }
        return result;
      },selector);
      const early=await state();
      await page.waitForTimeout(480);
      const later=await state();
      await page.screenshot({path:join(out,label+'.png'),timeout:8500});
      rows.push({label,requestedY:y,early,later,image:label+'.png'});
    }
    const report={readiness,origin:new URL(url).origin,finalOrigin:new URL(page.url()).origin,viewport,selector,rows,
      limits:'Document scroll samples only. Screenshots follow measurements. No touch or timing inference.'};
    await writeFile(join(out,'samples.json'),JSON.stringify(report,null,2),{flag:'wx'});
    print({folder:out,readiness,images:rows.length,actualY:rows.map(r=>r.later.scrollY),matched:rows.map(r=>Boolean(r.later.element))});
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err.message);process.exitCode=1});
