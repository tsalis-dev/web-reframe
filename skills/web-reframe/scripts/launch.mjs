// Data-only launch tools. The composer validates the shared project envelope.
import {preflight,priceScenario} from '../assets/shared/launch.mjs';
function check(ok,why){if(!ok)throw Error('Check launch '+why)}
function record(o,keys,strings=''){
 check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.split(' ').includes(k)),'fields');
 if(strings)for(const k of strings.split(' '))text(o[k]);
}
function text(v){check(typeof v==='string'&&v.trim()&&v.length<=2200,'text')}
function list(items,max,fn){
 check(Array.isArray(items)&&items.length&&items.length<=max,'list length');
 items.forEach(fn);
}
function named(items,max,fn){
 list(items,max,r=>{fn(r);text(r.name)});
 check(new Set(items.map(r=>r.name.trim())).size===items.length,'unique names');
}
function number(n){check(n===null||(Number.isFinite(n)&&n>=0&&n<=1e12),'nonnegative value or null')}
function choice(v,values){check(values.split(' ').includes(v),'option')}
function flag(v){check(typeof v==='boolean','flag')}
export function validateLaunch(l,revision,findings){
 record(l,'map costs audit journey');
 check(Object.keys(l).length,'section');
 const summary={revision};
 if('map' in l){
  named(l.map,8,m=>{
   record(m,'name basis tradeoff growth routes changes','basis tradeoff growth');
   named(m.routes,12,r=>{
    record(r,'name steps');
    list(r.steps,16,s=>record(s,'title detail access','title detail access'));
   });
   list(m.changes,30,text);
  });
  summary.architectures=l.map.map(m=>m.name);
 }
 if('costs' in l){
  const c=l.costs;
  record(c,'currency scenarios plans limits','currency limits');
  list(c.scenarios,12,text);
  check(new Set(c.scenarios).size===c.scenarios.length,'scenario names');
  named(c.plans,8,p=>{
   record(p,'name base source terms meters','source terms');
   number(p.base);
   named(p.meters,24,m=>{
    record(m,'name unit included usage policy rate block','unit');
    number(m.included);
    choice(m.policy,'Stop Bill Unknown');
    list(m.usage,12,number);
    check(m.usage.length===c.scenarios.length,'scenario coverage');
    if(m.policy==='Bill'){
     number(m.rate);number(m.block);
     check(m.rate>0&&m.block>=1e-6,'billing increments');
    }else check(!('rate' in m||'block' in m),'unexpected rates');
   });
  });
  summary.estimates=c.plans.map(p=>({name:p.name,scenarios:c.scenarios.map((name,i)=>({name,...priceScenario(p,i)}))}));
 }
 if('journey' in l)named(l.journey,20,j=>record(j,'name action expected fallback basis','action expected fallback basis'));
 if('audit' in l){
  const a=l.audit;
  record(a,'target complete checks recovery operation followup','target recovery operation followup');
  flag(a.complete);
  named(a.checks,120,r=>{
   record(r,'name required result evidence revision freshness proof next','revision proof next');
   flag(r.required);choice(r.result,'Pass Pending Fail');choice(r.evidence,'Verified Simulated Estimated Untested');
   choice(r.freshness,'Current Affected Stale Superseded');
   if(r.freshness==='Current')check(r.revision===revision,'revision');
   if(r.evidence==='Untested'||r.evidence==='Estimated')check(r.result==='Pending','unverified outcome');
  });
  summary.preflight=preflight(a,revision,findings);
 }
 return summary;
}
