import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
const req=createRequire(import.meta.url);
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const dir=await mkdtemp(join(tmpdir(),'wr-scroll-'));
const browser=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
try{
 const fixture=await readFile(new URL('fixtures/controls.js',import.meta.url),'utf8');
 const source=fixture.replace('return {label:items[item]',"return {scrollKey:'page'+page,label:items[item]")
   .replace('+actions,moving',"+actions+'<div style=\"height:1400px\"></div>',moving");
 const adapter=join(dir,'project.js'),out=join(dir,'preview.html');
 await writeFile(adapter,source);
 execFileSync(process.execPath,[fileURLToPath(new URL('../skills/web-reframe/scripts/compose-lab.mjs',import.meta.url)),adapter,out]);
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(pathToFileURL(out).href);
  const frame=page.locator('.frame').last();
  await frame.hover();
  await page.mouse.wheel(0,120);
  await page.waitForFunction(()=>document.querySelector('.frame').scrollTop>0,null,{timeout:4000});
  const position=()=>frame.evaluate(el=>el.scrollTop);
  const previous=await position();
  await page.locator('#palette').selectOption({label:'Alternate'});
  assert.equal(await position(),previous);
  await page.locator('[data-action="open"]').click();
  assert.equal(await position(),0);
  await page.close();
 }
 console.log('Lab scroll continuity and page reset passed at 1280 and 390');
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
