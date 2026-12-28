function renderLaunch(root){
 const {map,costs,audit,journey}=data.launch;
 const out=box('stack'),status=live();
 const options=[];
 function add(label,render){options.push({label,render})}
 const tip=(title,detail)=>box('card',heading(title),txt(detail));
 if(map)add('Architecture',()=>{
  const view=box('stack');
  function draw(index){
   const m=map[index],paths=box('stack');
   view.replaceChildren(box('card',txt(m.basis,'muted'),heading(m.name),txt(m.tradeoff)));
   function path(i){
    const steps=m.routes[i].steps;
    const nodes=box('stack'),detail=box('card');
    nodes.style.gap='4px';
    function selectStep(j){
     Array.from(nodes.querySelectorAll('button')).forEach((b,k)=>b.setAttribute('aria-pressed',j===k));
     const s=steps[j];
     detail.replaceChildren(txt(s.access,'muted'),heading(s.title),txt(s.detail));
     status.textContent=t(m.name)+' / '+t(m.routes[i].name)+' / '+t(s.title)
    }
    steps.forEach((s,j)=>{
     const b=button('',()=>selectStep(j),'spread');
     b.append(el('span','',String(j+1).padStart(2,'0')+'   '+t(s.title)),el('span','muted',t(s.access)));
     if(j){const arrow=box('muted','↓');arrow.style.paddingLeft='20px';arrow.setAttribute('aria-hidden','true');nodes.append(arrow)}
     nodes.append(b)
    });
    paths.replaceChildren(box('pair',nodes,detail));selectStep(0);
   }
   view.append(controls('Data flow',m.routes.map(r=>r.name),0,path),paths,info('Migration',...m.changes),info('Growth',m.growth));path(0);
  }
  function compare(){
   view.replaceChildren(...map.map(m=>box('card',heading(m.name),txt(m.tradeoff),line('Growth',m.growth),info('Migration',...m.changes))));
   status.textContent=t('Compare');
  }
  const names=map.map(m=>m.name);
  if(map.length>1)names.push('Compare');
  out.append(controls('Architecture',names,0,i=>i===map.length?compare():draw(i)),view);
  draw(0)
 });
 if(costs)add('Cost & growth',()=>{
  const view=box('stack');
  const decimal=n=>n===null?t('Unknown'):n.toLocaleString(data.lang,{maximumSignificantDigits:10});
  const amount=n=>n===null?t('Unknown'):decimal(n)+' '+costs.currency;
  function change(i){
   const cards=box(costs.plans.length===1?'stack':'pair');
   view.replaceChildren(txt(costs.limits,'muted'),cards);
   const report=[];
   for(const plan of costs.plans){
    const {rows,subtotal,status:state}=priceScenario(plan,i);
    const price=amount(subtotal);
    const card=box('card',box('spread',heading(plan.name),el('b',state==='Modeled estimate'?'muted':'warn',t(state))),
     txt('Known monthly subtotal','muted'),el('h2','',price),line('Base',amount(plan.base)));
    report.push(t(plan.name)+' · '+t(state)+' · '+price);
    rows.forEach((r,j)=>{
     const m=plan.meters[j],bar=rail(m.included?r.used/m.included:r.used?1:0);
     const label=decimal(r.used)+' / '+decimal(m.included)+' '+m.unit;
     const section=box('stack',line(r.name,label));
     if(r.used!==null&&m.included!==null)section.append(bar);
     const outcome=r.state==='Stop'?'Demand above cap':r.state==='Bill'?'Extra charge':r.state;
     const value=r.state==='Stop'?decimal(r.used-m.included)+' '+m.unit:amount(r.fee);
     section.append(box('spread',txt(outcome,r.state==='Within allowance'?'muted':'warn'),el('b','',value)));
     if(m.policy==='Bill')section.append(txt(amount(m.rate)+' / '+decimal(m.block)+' '+m.unit,'muted'));
     if(r.remaining!==null)section.append(txt(t('Remaining')+' · '+decimal(r.remaining)+' '+m.unit,'muted'));
     card.append(section)
    });
    card.append(txt(plan.terms),info('Source and assumptions',plan.source));cards.append(card)
   }
   status.textContent=t(costs.scenarios[i])+' · '+report.join(' / ')
  }
  out.append(controls('Demand',costs.scenarios,0,change),view);change(0)
 });
 if(journey)add('Launch walkthrough',()=>{
  const view=box('stack');
  function change(i){
   const s=journey[i];
   view.replaceChildren(txt(s.basis,'muted'),tip(s.name,s.action),box('pair',tip('Expected',s.expected),tip('If interrupted',s.fallback)));
   status.textContent=(i+1)+' / '+journey.length+' · '+t(s.name)
  }
  out.append(txt('Offline rehearsal only. No action is sent.','muted'),controls('Journey',journey.map(j=>j.name),0,change),view);change(0)
 });
 if(audit)add('Release checks',()=>{
  const related=(data.findings||[]).filter(r=>r.priority==='Required').map(r=>({...r,required:true,name:t(r.module)+' · '+r.title,proof:r.actual,next:r.next||r.limit}));
  const checks=[...audit.checks,...related];
  const state=preflight(audit,data.revision,related),view=box('stack');
  const unresolved=r=>r.result!=='Pass'||r.evidence!=='Verified'||r.freshness!=='Current'||r.revision!==data.revision;
  function change(i){
   const rows=checks.filter(r=>!i||unresolved(r)&&(i===1||r.required));
   view.replaceChildren(...rows.map(r=>{
    const item=box('card',box('spread',heading(r.name),el('b',unresolved(r)?'warn':'good',t(unresolved(r)&&r.result==='Pass'?'Needs verification':r.result))),
     txt([t(r.required?'Required':'Optional'),t(r.evidence),t(r.freshness),r.revision].join(' · '),'muted'),
     txt(r.proof),info('Next step',r.next));
    return item
   }));
   if(!rows.length)view.append(txt('No matching checks'));
   status.textContent=rows.length+' / '+checks.length+' · '+t(state)
  }
  out.append(box('card',txt(audit.target,'muted'),el('h2',state==='Required checks passed'?'good':'warn',t(state)),
   txt('For the stated preflight only. No deployment or approval is implied.','muted')),
   controls('Filter checks',['All','Open','Open required'],0,change),view,
   tip('Operation record',audit.operation),tip('Recovery',audit.recovery),tip('After launch',audit.followup));change(0)
 });
 const open=i=>{out.replaceChildren();options[i].render()};
 root.append(txt(data.project+'  /  '+data.revision,'muted'));
 if(options.length>1)root.append(controls('Launch tools',options.map(o=>o.label),0,open));
 root.append(out,status);open(0)
}
