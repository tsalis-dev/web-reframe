// A local collection adapter shared by the scale and visitor labs.
const [main,side]=layout(),frame=box('stage'),track=box(''),position=el('output'),range=el('input'),statusLine=live();
const cache=new Map();
function sample(i,tier=1){
 const k=mod(i,assets.length)+':'+tier;
 if(!cache.has(k))cache.set(k,art(i,tier));
 return cache.get(k).cloneNode(true)
}
let count=data.count,film=false,phone=false,windowed=true,current=0,pos=0,goal=0,step=1,cols=1,total=1,raf=0,drag,seen=[],listener=()=>{},manual=()=>{},tileMap=new Map(),open=false;
const image=box(''),close=button('Close',()=>view(false)),overlay=box('stack',image,close);
overlay.style.cssText='position:absolute;inset:0;z-index:4;padding:15px;background:#19191b;grid-template-rows:minmax(0,1fr) auto;place-items:center';
image.style.cssText='width:100%;height:100%;min-height:0;display:grid;grid-template-rows:minmax(0,1fr);place-items:center';overlay.hidden=true;
frame.style.cssText='width:100%;height:clamp(305px,44vw,480px);margin:auto;user-select:none;touch-action:pan-x;cursor:grab';
frame.setAttribute('aria-label',t('Collection'));
track.style.cssText='position:absolute;inset:0';frame.append(track,overlay);
range.type='range';range.min=1;range.setAttribute('aria-label',t('Position'));
const prev=button('←',()=>jump(current-1)),next=button('→',()=>jump(current+1)),expand=button('Open',()=>view(true));
prev.setAttribute('aria-label',t('Previous'));next.setAttribute('aria-label',t('Next'));
main.append(box('spread',controls('Layout',data.layouts,0,i=>{manual();film=!!i;layoutStage()}),controls('Viewport',['Desktop','Phone'],0,i=>{manual();phone=!!i;layoutStage()})),frame,range,box('spread',box('row',prev,position,next),expand),statusLine);
range.oninput=()=>jump(+range.value-1);
const limit=()=>Math.max(0,total-frame.clientHeight);
const normalize=x=>film?mod(x,total):clamp(x,0,limit());
function layoutStage(){
 stopGlide();frame.style.maxWidth=phone?'274px':'none';frame.style.touchAction=film?'pan-y':'pan-x';
 const w=frame.clientWidth;
 cols=film?1:w<360?2:w>570?4:3;
 step=film?w*.6:w/cols*.93;
 total=step*Math.ceil(count/cols);
 range.max=count;tileMap.clear();track.replaceChildren();jump(current,false)
}
function view(v){
 manual();stopGlide();open=v;overlay.hidden=!v;expand.hidden=v;draw(false);
 (v?close:expand).focus({preventScroll:true})
}
function stopGlide(){cancelAnimationFrame(raf);goal=pos}
function jump(i,interact=true){
 if(interact)manual();
 stopGlide();current=film?mod(i,count):clamp(i,0,count-1);
 pos=goal=normalize(film?current*step:Math.floor(current/cols)*step);draw(false)
}
function mountTile(i){
 const n=box('');n.dataset.id=i;
 n.style.cssText='position:absolute;overflow:hidden;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;background:#363639;border-radius:5px';
 if(film){n.style.width='56%';n.style.top='12%';n.style.height='76%'}
 else{n.style.left=(i%cols*100/cols)+'%';n.style.top=Math.floor(i/cols)*step+'px';n.style.width='calc('+100/cols+'% - 6px)';n.style.height=step-6+'px'}
 tileMap.set(i,n);track.append(n)
}
function paintTile(i,tier){
 const n=tileMap.get(i);
 if(!n||n.dataset.tier===String(tier))return;
 n.dataset.tier=String(tier);
 n.replaceChildren(tier<0?t('Waiting'):sample(i,tier));
 if(tier>=0&&!reduced.matches)n.animate([{filter:'opacity(.15)'},{filter:'opacity(1)'}],{duration:210})
}
function draw(follow=true){
 const first=Math.floor(pos/step),end=Math.ceil((pos+frame.clientHeight)/step);
 if(follow)current=film?mod(Math.round(pos/step),count):clamp(first*cols,0,count-1);
 const nearby=[];seen=[];
 if(film){
  for(let j=-3;j<=3;j++){
   const i=mod(first+j,count);nearby.push(i);
   if(Math.abs((first+j)*step-pos)<frame.clientWidth*.78)seen.push(i)
  }
 }else{
  for(let i=Math.max(0,(first-1)*cols);i<Math.min(count,(end+1)*cols);i++){
   nearby.push(i);if(Math.floor(i/cols)*step+step-6>pos&&Math.floor(i/cols)*step<pos+frame.clientHeight)seen.push(i)
  }
 }
 if(windowed){
  const keep=new Set(nearby);
  for(const [i,n] of tileMap)if(!keep.has(i)){n.remove();tileMap.delete(i)}
  for(const i of nearby)if(!tileMap.has(i))mountTile(i)
 }else if(!tileMap.size)for(let i=0;i<count;i++)mountTile(i);
 track.style.transform=film?'none':'translate3d(0,'+-pos+'px,0)';
 if(film)for(const i of nearby){
  const n=tileMap.get(i),d=i*step-pos+total*Math.round((pos-i*step)/total);
  n.style.transform='translateX('+(frame.clientWidth*.22+d)+'px)';n.style.opacity=1-.72*Math.min(1,Math.abs(d)/step)
 }
 if(film&&!windowed)for(const [i,n] of tileMap){
  const hidden=!nearby.includes(i);if(n.hidden!==hidden)n.hidden=hidden
 }
 if(open)seen=[current];
 position.textContent=fmt(current+1)+' / '+fmt(count);range.value=current+1;listener(nearby)
}
function enlarge(tier){
 if(!open)return;
 if(image.dataset.key===current+':'+tier)return;
 image.dataset.key=current+':'+tier;
 if(tier<0){image.textContent=t('Waiting');return}
 const img=sample(current,tier);img.style.cssText='object-fit:contain;min-height:0';image.replaceChildren(img)
}
function glide(delta){
 cancelAnimationFrame(raf);goal=film?goal+delta:normalize(goal+delta);
 let at=performance.now();
 function advance(now){
  const dx=goal-pos,move=reduced.matches||Math.abs(dx)<.5?dx:dx*(1-Math.exp(-clamp(now-at,5,60)/95));at=now;
  const raw=pos+move;pos=normalize(raw);goal+=pos-raw;draw();if(Math.abs(goal-pos)>.02)raf=requestAnimationFrame(advance)
 }
 raf=requestAnimationFrame(advance)
}
frame.addEventListener('wheel',e=>{
 if(open||e.ctrlKey||e.metaKey)return;
 const d=(film&&Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?frame.clientHeight:1);
 if(!d||(!film&&((pos<=0&&d<0)||(pos>=limit()&&d>0))))return;
 e.preventDefault();manual();glide(clamp(d,-1200,1200))
},{passive:false});
frame.onpointerdown=e=>{
 if(open||e.button!==0||!e.isPrimary)return;
 manual();stopGlide();frame.setPointerCapture(e.pointerId);
 drag={x:film?e.clientX:e.clientY,time:e.timeStamp,vel:0,moved:0,id:e.target.closest('[data-id]')?.dataset.id}
};
frame.onpointermove=e=>{
 if(!drag)return;
 const x=film?e.clientX:e.clientY,d=drag.x-x;
 drag.moved+=Math.abs(d);drag.vel=.5*drag.vel+.5*d/Math.max(8,e.timeStamp-drag.time);drag.x=x;drag.time=e.timeStamp;
 pos=goal=normalize(pos+d);draw()
};
frame.onpointerup=e=>{
 if(!drag)return;
 const record=drag;drag=null;
 if(record.moved<5&&record.id!==undefined){current=+record.id;view(true)}
 else if(!reduced.matches&&e.timeStamp-record.time<90)glide(clamp(record.vel*150,-1000,1000))
};
frame.onpointercancel=()=>drag=null;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&open)view(false);
 if(![prev,next,expand,close].includes(e.target))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(current+(e.key==='ArrowLeft'?-1:1))}
});
new ResizeObserver(()=>layoutStage()).observe(frame);
function volume(change){
 side.append(dropdown('Collection',data.sizes.map(n=>fmt(n)),data.sizes.indexOf(count),i=>{
  manual();count=data.sizes[i];current=0;change();layoutStage()
 }))
}
