const [main,side]=layout();
let selected=0,mode=3,net=1,phone=false,compare=false,detail=false;
const profiles=[20,1.6,.6],names=['Essential','Balanced','Enhanced','Adaptive'];
const stage=box('stack'),summary=live(),netLabel=['Wi-Fi · 20 Mbps','4G · 1.6 Mbps','3G · 0.6 Mbps'];
function render(){
 const tier=mode===3?(detail?2:net===2?0:net===1||phone?1:2):mode;
 const a=assets[selected];stage.replaceChildren();
 const frames=box(compare?'pair':'stack');
 for(const level of compare?[tier===2?0:2,tier]:[tier]){
  const img=art(selected,level);img.style.objectFit=detail?'cover':'contain';
  if(detail&&a.images)img.style.transform='scale(1.85)';
  const frame=box('stage',img,box('caption',el('strong','',a.name),t(names[level])));
  frame.style.aspectRatio=phone?'9/14':'4/3';frame.style.width='100%';frame.style.maxWidth=phone?'268px':'none';frame.style.margin='auto';frame.style.minHeight='0';
  if(!reduced.matches)frame.animate([{opacity:.4},{opacity:1}],{duration:300});
  frames.append(box('stack',frame,stats(['Model size',fmt(a.kb[level])+' KB'],['Transfer only',fmt(a.kb[level]*.008/profiles[net])+' s'])))
 }
 stage.append(frames);
 summary.textContent=t('Selected')+' · '+t(names[tier])+' · '+(mode===3?t(detail?'Detail requested':net===2?'Constrained link':net===1||phone?'Moderate demand':'Wide fast connection'):t('Manual override'));
}
const toggle=(name,act)=>{
 const b=button(name,()=>{b.setAttribute('aria-pressed',act());render()});b.setAttribute('aria-pressed','false');return b
};
main.append(stage,box('row',toggle('Compare',()=>compare=!compare),toggle('Inspect detail',()=>detail=!detail)),summary);
side.append(dropdown('Sample',assets.map(x=>x.name),0,i=>{selected=i;render()}),
 controls('Viewport',['Desktop','Phone'],0,i=>{phone=!!i;render()}),
 dropdown('Network model',netLabel,net,i=>{net=i;render()}),
 heading('Quality'),controls('Quality',names,3,i=>{mode=i;render()}),
 info('How to read this','Compare shows a contrasting tier first. Adaptive uses the smallest tier at 0.6 Mbps and the middle tier on phones or 1.6 Mbps. Explicit detail requests use Enhanced.','Transfer time uses the configured decimal kilobytes and throughput. It excludes latency, processing, caching and rendering. The phone frame models width only.'));
render();
