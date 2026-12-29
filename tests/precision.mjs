// Run with an optional trusted 1.1.0 repository path for the paired run.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
const req=createRequire(import.meta.url);
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const root=fileURLToPath(new URL('..',import.meta.url));
const channel=process.env.WR_CHANNEL;
const viewport={width:800,height:500};
const fixtures={
  document:'<main id="target" style="height:3000px"></main>',
  panel:'<div style="overflow:auto;height:100vh"><main id="target" style="height:3000px"></main></div>',
  slide:'<main id="target">Moving</main><script>let x=0;onwheel=e=>document.querySelector("main").style.transform="translateX("+(x-=e.deltaY)+"px)"</script>',
  sticky:'<div style="height:3000px"><header id="target" style="position:sticky;top:0">Pinned</header></div>',
  frame:'<iframe style="width:100vw;height:100vh" srcdoc="<p>Frame</p>"></iframe>',
  horizontal:'<div style="overflow:auto;width:100vw;height:100vh"><div id="target" style="width:3000px">X</div></div>',
  hover:'<article>One</article><article>Two</article><aside id="target">Preview</aside>'
};
const browser=await pw.chromium.launch({channel});
const versions=process.argv[2]?[resolve(process.argv[2]),root]:[root];
try{
 for(const repo of versions){
  const scripts=join(repo,'skills/web-reframe/scripts');
  const {measureMotion}=await import(pathToFileURL(join(scripts,'motion.mjs')));
  const current=repo===root;
  const result={};
  for(const [name,html] of Object.entries(fixtures)){
   const page=await browser.newPage({viewport});
   await page.setContent('<!doctype html><style>body{margin:0}article{height:120px}</style>'+html);
   const options={viewport,selector:'#target',duration:650,delta:120};
   if(name==='horizontal')options.axis='x';
   if(name==='hover')Object.assign(options,{hover:'article',preview:'aside'});
   try{
    const report=await measureMotion(page,options);
    const down=report.wheel[0].summary;
    const panel=down.panels?.[0];
    result[name]={dy:down.dy,sources:down.sources,partial:report.partial};
    if(name==='hover')result[name].pointerEvents=report.hover[0].events.length;
    if(!current)continue;
    if(name==='document')assert.equal(down.dy,120);
    if(name==='panel'){
     assert.equal(down.dy,0);assert.equal(panel.y.delta,120);
     assert.equal(report.wheel[1].summary.panels[0].y.delta,-120);
     assert.equal(report.wheel[2].summary.panels[0].y.delta,0);
     assert.ok(report.wheel[2].summary.panels[0].y.travel>0);
    }
    if(name==='slide'){assert.equal(down.element.x.delta,-120);assert.ok(down.transformed)}
    if(name==='horizontal')assert.equal(panel.x.delta,120);
    if(name==='sticky'){assert.ok(down.stationaryDuringTravel);assert.equal(down.position,'sticky')}
    if(name==='frame'){assert.ok(report.partial);assert.match(report.issues.join(' '),/no trusted/);assert.equal(down.dy,null)}
    if(name==='hover'){assert.ok(report.hover[0].events.length>1);assert.ok(report.hover.every(t=>t.hit))}
   }catch(e){
    if(current||name!=='frame'||e.name!=='TimeoutError')throw e;
    result[name]='timeout';
   }finally{await page.close()}
  }
  console.log(current?'Current':'Baseline',JSON.stringify(result));
 }
}finally{await browser.close()}

const folder=await mkdtemp(join(tmpdir(),'wr-ready-'));
const server=createServer((req,res)=>{
 res.setHeader('content-type','text/html');
 res.end('<!doctype html><body style="margin:0"><div class="preloader" style="position:fixed;inset:0"></div><main hidden style="height:3000px">Ready</main><script>setTimeout(()=>{document.querySelector("div").remove();document.querySelector("main").hidden=false},1200)</script>');
});
try{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const cli=join(root,'skills/web-reframe/scripts/observe.mjs');
 const url='http://127.0.0.1:'+server.address().port+'/';
 const out=join(folder,'ready');
 await run(process.execPath,[cli,'motion',url,out,'--ready','main','--wait','0','--duration','600',
  '--playwright-dir',dirname(dirname(fileURLToPath(import.meta.url))),...(channel?['--channel',channel]:[])]);
 const report=JSON.parse(await readFile(join(out,'motion.json')));
 assert.equal(report.readiness.ready,true);assert.equal(report.wheel[0].summary.dy,120);
 console.log('Delayed loader passed');
}finally{server.close();await rm(folder,{recursive:true,force:true})}
