// Exercise the complete installed skill with no neighboring examples or project files.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,readFile,readdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const req=createRequire(resolve('workspace.cjs'));
let pw;
try{pw=req('playwright')}catch{pw=req('@playwright/test')}
const base=resolve(process.argv[2]||'test-results');
await mkdir(base,{recursive:true});
const temp=await mkdtemp(join(base,'independent-'));
const file=name=>join(temp,name);
const run=(script,...args)=>execFileSync(process.execPath,[script,...args],{cwd:temp,stdio:'pipe'});
run(fileURLToPath(new URL('../scripts/install.mjs',import.meta.url)),'codex',temp);
const skill=file('.agents/skills/web-reframe');
const compose=(name,...args)=>run(join(skill,'scripts','compose-'+name+'.mjs'),...args);
const content=async name=>readFile(file(name),'utf8');
const templates=join(skill,'assets/templates');
assert.deepEqual((await readdir(templates)).sort(),['direction-lab.html','fidelity-report.html','frame.html']);
for(const name of await readdir(skill,{recursive:true})){
 if(name.endsWith('.html')){
  assert.ok(name.replaceAll('\\','/').startsWith('assets/templates/'));
  assert.doesNotMatch(await readFile(join(skill,name),'utf8'),/data:image\/[^;]+;base64,/);
 }
}
for(const [kind,...args] of [['lab'],['report'],...['quality','scalability','real-world','recovery','launch','project-report'].map(k=>['tool',k])]){
 const key=args[0]||kind,ext=kind==='lab'?'.js':'.json',dest=file(key+ext),alias=file(key+'-legacy'+ext);
 compose(kind,'--init',...args,dest);
 compose(kind,'--extract',...args,alias);
 assert.equal(await readFile(dest,'utf8'),await readFile(alias,'utf8'));
 assert.throws(()=>compose(kind,'--init',...args,dest));
 assert.throws(()=>compose(kind,...args,dest,file(key+'-unfilled.html')));
}
const adapter=`const project={
 id:'standalone',revision:'v1',task:'Choose',name:'Untitled',count:1,
 pages:[{title:'Select',fields:{},check:'Change the current item',
 directions:['Left','Right'].map(name=>({name,tradeoff:name,values:{motion:'Offset',speed:'Gentle'}}))}],
 shared:{motion:{label:'Behavior',choices:['Offset','None']},speed:{label:'Tempo',choices:['Gentle']}},
 tempo:{Gentle:725},easing:'linear',css:'#stage{height:200px}',
 scene(){return {label:'Stage',html:'<article>Only the supplied content</article>'}},
 transition({frame,timing}){frame.dataset.duration=timing.duration;frame.dataset.curve=timing.easing}
};`;
await writeFile(file('project.js'),adapter);
compose('lab',file('project.js'),file('page.html'));
const input=JSON.parse(await content('quality.json'));
const media=['A','B','C'].map(name=>({name,kb:[1,2,3]}));
Object.assign(input,{project:'Test',title:'Transfer',scope:'Model',notice:'No measurements',media});
const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
media[1].images=[pixel,pixel,pixel];
await writeFile(file('input.json'),JSON.stringify(input));
compose('tool','quality',file('input.json'),file('quality.html'));
const b=await pw.chromium.launch({channel:process.env.WR_CHANNEL||undefined});
try{
 const p=await b.newPage({viewport:{width:390,height:850},reducedMotion:'no-preference'});
 p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route(/^https?:/,r=>{errors.push('Unexpected network');return r.abort()});
 const open=name=>p.goto(pathToFileURL(name).href);
 for(const [page,match] of [['direction-lab',/No project loaded/],['fidelity-report',/No checks loaded/],['frame',/Compose a project/]]){
  await open(join(templates,page+'.html'));
  assert.match(await p.locator('body').innerText(),match);
  assert.equal(await p.locator('button:visible').count(),0);
 }
 await open(file('page.html'));
 assert.equal(await p.locator('#fields select').count(),2);
 assert.equal(await p.locator('#stage').innerText(),'Only the supplied content');
 assert.equal(await p.locator('#stage img,#stage svg').count(),0);
 await p.getByRole('button',{name:'Right',exact:true}).click();
 assert.equal(await p.locator('.frame').getAttribute('data-duration'),'725');
 assert.equal(await p.locator('.frame').getAttribute('data-curve'),'linear');
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.locator('#reduced').waitFor();
 await p.getByRole('button',{name:'Left',exact:true}).click();
 assert.equal(await p.locator('.frame').getAttribute('data-duration'),null);
 await open(file('quality.html'));
 assert.equal(await p.locator('.stage img').count(),0);
 assert.match(await p.locator('.stage').innerText(),/No image supplied/);
 await p.locator('select').first().selectOption({index:1});
 await p.locator('.stage img').evaluate(n=>n.decode());
 assert.equal(await p.locator('.stage img').getAttribute('src'),pixel);
 assert.deepEqual(errors,[]);
 console.log('Empty templates, custom motion, blank inputs, isolation and supplied media passed');
}finally{await b.close()}
