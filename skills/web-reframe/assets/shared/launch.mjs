// Same calculations in Node and the offline report. No external operations.
export function priceScenario(plan,index){
 const rows=plan.meters.map(m=>{
  const used=m.usage[index],unknown=used===null||m.included===null;
  const over=unknown?null:Math.max(0,used-m.included);
  const state=unknown?'Unknown':!over?'Within allowance':m.policy;
  let fee=over===0?0:null;
  if(over>0&&m.policy==='Bill'){
   // Count whole billing blocks using common decimal units, even at exact boundaries.
   const parts=[used,m.included,m.block].map(value=>{
    const [digits,e='0']=String(value).split('e');
    return [BigInt(digits.replace('.','')),Number(e)-(digits.split('.')[1]?.length||0)];
   });
   const exponent=Math.min(...parts.map(p=>p[1]));
   const [usage,quota,block]=parts.map(([n,e])=>n*10n**BigInt(e-exponent));
   fee=Number((usage-quota+block-1n)/block)*m.rate;
  }
  return {name:m.name,used,state,fee,remaining:unknown?null:Math.max(0,m.included-used)};
 });
 const subtotal=rows.reduce((sum,r)=>sum+(r.fee??0),plan.base??0);
 const incomplete=plan.base===null||rows.some(r=>r.fee===null);
 const status=rows.some(r=>r.state==='Stop')?'Capacity exceeded':incomplete?'Incomplete estimate':'Modeled estimate';
 return {rows,subtotal,status};
}
export function preflight(audit,revision,findings=[]){
 const required=audit.checks.filter(r=>r.required).concat(findings.filter(r=>r.priority==='Required'));
 if(required.some(r=>r.revision===revision&&r.freshness==='Current'&&r.result==='Fail'))return 'Blocked';
 if(!audit.complete||!audit.checks.some(r=>r.required))return 'Partial audit';
 if(required.some(r=>r.revision!==revision||r.freshness!=='Current'||r.result!=='Pass'||r.evidence!=='Verified'))return 'Needs verification';
 return 'Required checks passed';
}
