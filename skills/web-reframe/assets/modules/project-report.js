const sheet=box('layout'),nav=el('nav','stack'),main=el('main'),page=box('stack'),body=box('stack');
sheet.append(nav,main);mount.append(sheet);
const css=el('style','',`
.layout{grid-template-columns:200px minmax(0,1fr)}
nav{grid-area:1/1;gap:5px}
nav button{text-align:left;border-color:transparent}
nav h3{margin:8px 10px 15px}
main{grid-area:1/2}
.jump{display:flex;text-align:left;align-items:center;gap:9px;justify-content:space-between;flex-wrap:wrap;padding:14px}
.jump span{font-size:13px}
.stage{min-height:177px}
.stage .art{object-position:55% 45%}
.stage .caption{background:linear-gradient(90deg,#000a,transparent);inset:0;display:flex;align-items:end;flex-wrap:wrap;gap:12px}
.stage .caption strong{font-size:42px}
.preview{width:100%;max-height:350px;object-fit:contain;background:var(--bg);border-radius:10px}
.preview.large{max-height:none}
@media(max-width:760px){.layout{grid-template-columns:minmax(0,1fr)}nav,main{grid-area:auto}nav{order:-1;display:flex;flex-wrap:wrap}nav button{flex:auto;padding:7px;font-size:13px;background:var(--bg)}nav h3{display:none}}
`);document.head.append(css);
const lanes=['Performance','Scale','Recovery'],findings=data.findings,checks=data.fidelity?.checks||[],tasks=data.actions,plan=new Set();
let frameId=0;
const freshness=r=>r.revision===data.revision?r.freshness:'Stale';
const verdict=r=>freshness(r)==='Current'?r.result:'Pending';
const grade=r=>verdict(r)==='Pass'?'good':verdict(r)==='Pending'?'muted':'warn';
const current=checks.flatMap(c=>c.views).map(v=>v.revision&&v.revision!==data.revision?'Unverified':v.status);
const required=findings.filter(r=>r.priority==='Required');
function readiness(){
 if(required.some(r=>verdict(r)==='Fail'))return 'Blocked';
 if(!required.length)return 'No required targets';
 if(required.some(r=>verdict(r)!=='Pass'))return 'Needs attention';
 return findings.some(r=>verdict(r)!=='Pass')?'Ready with recommendations':'Ready';
}
function link(title,value,fn,tone=''){
 const b=button(title,fn,'jump');b.append(el('span',tone,t(value)+' ›'));return b
}
function showEvidence(container,fields){
 const block=info('Evidence and limits');
 block.append(box('list',...fields.filter(([,v])=>v).map(([k,v])=>line(k,v))));
 container.append(block)
}
function summary(){
 const state=readiness();
 const hero=data.media?.[0].images?box('stage',art(0,2),box('caption',el('strong','',data.project))):heading(data.project);
 page.append(hero,box('card',txt('Performance assessment','muted'),el('h2',state.startsWith('Ready')?'good':'warn',t(state)),txt(data.summary),
 txt('Applies only to the stated performance scope. Launch approval is separate.','muted')));
 if(data.launch)page.append(link('Launch',data.launch.audit?preflight(data.launch.audit,data.revision,findings):'Planning',()=>show('Launch')));
 if(checks.length)page.append(link('Fidelity',current.filter(s=>s==='Verified').length+' / '+current.length+' '+t('verified views'),()=>show('Fidelity')));
 for(const lane of lanes){
  const subset=findings.filter(r=>r.module===lane);
  if(!subset.length)continue;
  const n=subset.filter(r=>verdict(r)==='Pass').length;
  page.append(link(lane,n+' / '+subset.length+' '+t('passed'),()=>show(lane),n===subset.length?'good':'warn'))
 }
 page.append(heading('Budget coverage'),box('list',...['Required','Preferred','Stretch'].map(priority=>{
  const set=findings.filter(r=>r.priority===priority);
  return line(priority,set.length?set.filter(r=>verdict(r)==='Pass').length+' / '+set.length:t('Not specified'))
 })));
 if(tasks.length)page.append(button('Review next steps',()=>show('Next steps'),'primary'))
}
function playback(v){
 const panels=v.panels||[];
 if(!panels.length)return;
 const images=panels.map(p=>{const img=el('img','preview');img.alt=p.alt;return img});
 const figures=panels.map((p,j)=>el('figure','stack',heading(p.label),images[j],button('Zoom',()=>images[j].classList.toggle('large'))));
 body.append(box(panels.length===1?'stack':'pair',...figures));
 const max=Math.max(...panels.map(p=>p.frames.at(-1).ms)),slider=el('input'),clock=el('output');
 slider.type='range';slider.min=0;slider.max=max;slider.setAttribute('aria-label',t('Sample time'));
 function paint(ms){
  slider.value=ms;clock.textContent=fmt(Math.round(ms))+' ms';
  panels.forEach((p,j)=>{
   const f=p.frames.findLast(x=>x.ms<=ms)||p.frames[0];
   if(images[j].dataset.at!==String(f.ms)){images[j].src=f.image;images[j].dataset.at=f.ms}
  })
 }
 paint(0);if(!max)return;
 function pause(){cancelAnimationFrame(frameId);frameId=0;play.textContent=t('Play')}
 const play=button('Play',()=>{
  if(frameId){pause();return}
  if(reduced.matches){paint(max);return}
  const start=performance.now()-(+slider.value>=max?0:+slider.value);
  play.textContent=t('Pause');
  function tick(now){
   const elapsed=clamp(now-start,0,max);paint(elapsed);
   if(elapsed<max)frameId=requestAnimationFrame(tick);else pause()
  }
  frameId=requestAnimationFrame(tick)
 });
 slider.oninput=()=>{pause();paint(+slider.value)};
 body.append(box('row',play,clock,txt('Sampled frames','muted')),slider)
}
function fidelity(index){
 const sub=box('stack');
 function pick(j){
  cancelAnimationFrame(frameId);frameId=0;
  const check=checks[index],v=check.views[j];
  const status=v.revision&&v.revision!==data.revision?'Unverified':v.status;
  body.replaceChildren(box('spread',heading(check.title),el('b',status==='Verified'?'good':'warn',t(status)+' · '+t(v.evidence))));
  playback(v);
  body.append(box('card',heading('Expected'),txt(v.expected),heading('Observed'),txt(v.actual)));
  if(v.metrics)body.append(stats(...v.metrics));
  if(v.next)body.append(txt(v.next,'warn'));
  showEvidence(body,[['Action',v.action],['Conditions',v.conditions],['Source',v.source],['Revision',v.revision||data.revision],['Limit',v.limit],['Scope',data.fidelity.scope],['Origin',data.fidelity.provenance]])
 }
 function check(i){
  index=i;sub.replaceChildren();
  const views=checks[i].views;
  if(views.length>1)sub.append(controls('View',views.map(v=>v.label),0,pick));
  pick(0)
 }
 page.append(dropdown('Check',checks.map(c=>c.title),index,check),sub,body);check(index)
}
function finding(module,index){
 const rows=findings.filter(r=>r.module===module);
 function render(i){
  cancelAnimationFrame(frameId);frameId=0;
  const r=rows[i],gradeText=verdict(r),bar=box('card');
  body.replaceChildren(box('spread',heading(r.title),el('b',grade(r),t(gradeText)+' · '+t(r.evidence))),
   txt(r.conditions+' · '+t(freshness(r)),'muted'),txt(r.impact));
  if(r.pair){
   const [a,b]=r.pair;
   const maximum=Math.max(a,b,0.000001);
   bar.append(heading(r.metric));
   const bars=[a,b].map((n,k)=>rail(n/maximum,k?'':'old'));
   for(const [k,n] of [a,b].entries())bar.append(box('spread',t(k?'After':'Before'),el('b','',fmt(n)+' '+r.unit)),bars[k]);
   if(['s','ms'].includes(r.unit)&&maximum>0){
    const slider=el('input'),clock=el('output');
    slider.type='range';slider.min=0;slider.max=1000;slider.value=1000;slider.setAttribute('aria-label',t('Elapsed time'));
    function paint(progress){
     slider.value=Math.round(progress*1000);
     clock.textContent=fmt(progress*maximum)+' '+r.unit;
     bars.forEach((b,i)=>b.fill(Math.min(progress,r.pair[i]/maximum)))
    }
    function stop(){cancelAnimationFrame(frameId);frameId=0;play.textContent=t('Replay')}
    const play=button('Replay',()=>{
     if(frameId){stop();return}
     const duration=maximum*(r.unit==='s'?1000:1);
     if(reduced.matches){paint(1);return}
     const start=performance.now()-(+slider.value===1000?0:+slider.value*.001*duration);
     function tick(now){const x=clamp((now-start)/duration,0,1);paint(x);if(x<1)frameId=requestAnimationFrame(tick);else stop()}
     play.textContent=t('Pause');frameId=requestAnimationFrame(tick)
    });
    slider.oninput=()=>{stop();paint(+slider.value/1000)};
    for(const b of bars)b.firstChild.style.transition='none';
    paint(1);bar.append(box('row',play,clock,txt('Duration illustration','muted')),slider)
   }
   bar.append(txt(r.comparison,'muted'));body.append(bar)
  }
  body.append(box('list',line('Priority',t(r.priority)),line('Goal',r.goal),line('Result',r.actual)));
  if(r.change)body.append(heading('What changed'),txt(r.change));
  if(r.tradeoff)body.append(txt(r.tradeoff,'warn'));
  if(r.next)body.append(txt(r.next));
  showEvidence(body,[['Revision',r.revision],['Source',r.source],['Method',r.method],['Limit',r.limit],['Original verdict',t(r.result)]])
 }
 if(rows.length>1)page.append(dropdown('Check',rows.map(r=>r.title),index,render));
 page.append(body);render(index)
}
function openRow(r){
 show(r.module,findings.filter(x=>x.module===r.module).indexOf(r))
}
function actions(){
 const counter=live(),update=()=>counter.textContent=plan.size+' / '+tasks.length+' '+t('selected locally');
 page.append(counter,txt('Selections last in this tab. They do not change a project or authorize action.','muted'));
 for(const action of tasks){
  const b=button('',()=>{if(plan.has(action))plan.delete(action);else plan.add(action);draw();note.hidden=true;update()});
  function draw(){b.textContent=t(plan.has(action)?'Selected':'Add to plan');b.setAttribute('aria-pressed',plan.has(action))}
  draw();
  const ref=findings.find(r=>r.title===action.check);
  const entry=box('card',box('spread',heading(action.title),el('b','warn',t(action.priority))),txt(action.reason),txt(action.cost,'muted'),txt(action.visual,'muted'),box('spread',button('View evidence',()=>ref?openRow(ref):show('Fidelity',checks.findIndex(c=>c.title===action.check))),b));
  page.append(entry)
 }
 const note=el('pre','card');note.style.whiteSpace='pre-wrap';note.hidden=true;
 page.append(button('Review selection',()=>{note.hidden=false;note.textContent=[data.project,data.revision,...Array.from(plan,a=>'• '+a.title+' — '+a.reason)].join(String.fromCharCode(10))}),note);

 update()
}
function evidence(){
 page.append(txt(data.revision,'muted'));
 for(const [i,c] of checks.entries())page.append(link(c.title,'Fidelity',()=>show('Fidelity',i)));
 for(const r of findings)page.append(link(r.title,t(r.evidence)+' · '+t(freshness(r)),()=>openRow(r),grade(r)));
 const history=findings.filter(r=>r.change);
 if(history.length)page.append(heading('Optimization history'),...history.map(r=>info(r.title,r.change,r.tradeoff||r.limit)))
}
const sections=['Overview',...(data.launch?['Launch']:[]),...(checks.length?['Fidelity']:[]),...lanes.filter(l=>findings.some(r=>r.module===l)),...(tasks.length?['Next steps']:[]),'Evidence'];
function show(section,index=0){
 cancelAnimationFrame(frameId);frameId=0;body.replaceChildren();page.replaceChildren(el('h2','',t(section)));
 Array.from(nav.querySelectorAll('button')).forEach((b,i)=>b.setAttribute('aria-pressed',sections[i]===section));
 if(section==='Overview')summary();
 else if(section==='Launch')renderLaunch(page);
 else if(section==='Fidelity')fidelity(index);
 else if(section==='Next steps')actions();
 else if(section==='Evidence')evidence();
 else finding(section,index)
}
main.append(page);nav.append(heading('Project report'),...sections.map(s=>button(s,()=>show(s))));show('Overview');
