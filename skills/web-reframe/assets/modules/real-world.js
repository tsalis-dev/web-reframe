let mode=1,net=0,path=0,warm=false,force=null,playing=false,time=0,prior=0,clock=0,lanes=[],lastStep=-1;
const clockText=el('output','num'),network=live(),result=live(),liveTable=box('card'),progress=rail(0);
const cut=button('Disconnect',()=>{force=speed()?0:net?[0,20,6,1.6,.6][net]:20;update();wake()});
const run=button('Run simulation',()=>playing?manual():reset(true),'primary');
const speed=()=>force??(net?[0,20,6,1.6,.6][net]:time<2?20:time<4.5?1.6:time<7.5?0:time<10?1.6:20);
const lane=adaptive=>({adaptive,loaded:new Map(warm?Array.from({length:12},(_,i)=>[i,adaptive?0:1]):[]),queue:new Map(),kb:0,available:0});
function request(s){
 const wanted=new Set();
 function add(i,k){
  if((s.loaded.get(i)??-1)>=k)return;
  const id=i*3+k;wanted.add(id);
  if(!s.queue.has(id))s.queue.set(id,{i,k,left:assets[i%assets.length].kb[k],delay:null})
 }
 if(open){
  if(s.adaptive)add(current,0);
  add(current,2)
 }else{
  for(const i of seen)add(i,s.adaptive?0:1);
  if(s.adaptive)for(const i of tileMap.keys())if(!seen.includes(i))add(i,0)
 }
 if(s.adaptive)s.queue=new Map([...wanted].map(id=>[id,s.queue.get(id)]));
 else if(s.queue.size>45)for(const id of s.queue.keys())if(!wanted.has(id)&&s.queue.size>30)s.queue.delete(id)
}
function transfer(s,dt){
 const mb=speed();if(!mb)return;
 const jobs=[...s.queue.entries()].slice(0,open&&s.adaptive?1:3);
 for(const [id,j] of jobs){
  j.delay??=mb<1?.35:mb<2?.16:mb<10?.085:.035;
  if(j.delay>0){j.delay-=dt;continue}
  const sent=Math.min(j.left,mb*125*dt/jobs.length);j.left-=sent;s.kb+=sent;
  if(j.left<=0){s.loaded.set(j.i,Math.max(j.k,s.loaded.get(j.i)??-1));s.queue.delete(id)}
 }
}
function update(){
 const mb=speed(),desc=mb?fmt(mb)+' Mbps':t('Offline');
 if(network.textContent!==desc)network.textContent=desc;
 cut.textContent=t(mb?'Disconnect':'Reconnect');
 for(const [i] of tileMap)paintTile(i,lanes[mode].loaded.get(i)??-1);
 enlarge(lanes[mode].loaded.get(current)??-1);
 const text=lanes.map(s=>seen.filter(i=>s.loaded.has(i)).length+' / '+seen.length+' · '+fmt(Math.round(s.kb))+' KB');
 if(liveTable.dataset.last!==text.join()){
  liveTable.dataset.last=text.join();
  liveTable.replaceChildren(heading('Ready in view · transfer'),line('Standard',text[0]),line('Adaptive',text[1]))
 }
 progress.fill(time/12);clockText.textContent=Math.floor(time)+' / 12 s'
}
function wake(){
 if(!clock&&(playing||speed()&&lanes.some(s=>s.queue.size))){prior=performance.now();clock=requestAnimationFrame(tick)}
}
function tick(ts){
 const dt=clamp((ts-prior)/1000,0,.1);prior=ts;
 if(playing){
  const slice=Math.min(12-time,dt);time+=slice;
  if(path===2){
   const n=Math.floor(time);
   if(n!==lastStep){
    lastStep=n;open=![0,3,7,11,12].includes(n);overlay.hidden=!open;expand.hidden=open;jump(n,false)
   }
  }else{
   const x=path===1?time*.45:time<6?time*1.7:time<9?10.2-(time-6)*2:4.2+(time-9)*.65;
   pos=goal=normalize((reduced.matches?Math.floor(x):x)*step);draw()
  }
  for(const s of lanes)if(seen.length&&seen.every(i=>s.loaded.has(i)))s.available+=slice;
  if(time>=12){
   playing=false;run.textContent=t('Replay');
   result.replaceChildren(heading('Time with all visible items available'),...lanes.map((s,j)=>line(j?'Adaptive':'Standard',fmt(Math.round(s.available/12*100))+'%')))
  }
 }
 for(const s of lanes)transfer(s,dt);
 update();clock=playing||speed()&&lanes.some(s=>s.queue.size)?requestAnimationFrame(tick):0
}
manual=()=>{
 if(playing||time>=12){playing=false;run.textContent=t('Replay');result.textContent=t('Manual control')}
};
listener=()=>{for(const s of lanes)request(s);update();wake()};
function reset(play=false){
 playing=play;stopGlide();time=0;force=null;current=0;lastStep=-1;open=false;overlay.hidden=true;expand.hidden=false;
 run.textContent=t(play?'Stop':'Run simulation');result.textContent=t(play?'Running':'Ready');
 lanes=[lane(false),lane(true)];layoutStage()
}
main.prepend(box('spread',network,cut));
main.append(controls('Preview',['Standard','Adaptive'],1,i=>{mode=i;update()}));
side.append(dropdown('Network',['Disconnect cycle','Wi-Fi','4G','Slow 4G','3G'],0,i=>{net=i;force=null;update();wake()}),
 dropdown('Behavior',['Rush and reverse','Explore slowly','Open and close'],0,i=>{path=i;reset()}),
 controls('Visit',['First visit','Return visit'],0,i=>{warm=!!i;reset()}));
volume(()=>reset());
side.append(run,progress,box('spread',result,clockText),liveTable,info('Model and limits',
 'Two independent queues receive the same input and throughput for 12 seconds. Switch the visible strategy during playback. Manual scrolling takes over.',
 'The cycle slows at 2 s, goes offline at 4.5 s, resumes at 7.5 s and recovers at 10 s. Manual connection changes override the cycle until replay.',
 'Standard queues medium versions. Adaptive prioritizes visible small previews and nearby items. Both request detail on open. A return visit starts with 12 cached items. Any available preview counts as ready.',
 'Transfers use configured sizes, shared bandwidth and modeled latency. This is a demonstration, not a physical device or network benchmark.'));
statusLine.textContent=t('Drag to take control. Select an item to inspect it.');reset();
