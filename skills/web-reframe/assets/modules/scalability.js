const statsBox=box('card'),results=live(),estimate=box('card');
let ratio=0,quality=1;
function forecast(){
 const kb=assets.reduce((sum,a)=>sum+a.kb[quality],0)/assets.length;
 const all=assets.reduce((sum,a)=>sum+a.kb.reduce((p,x)=>p+x,0),0)/assets.length;
 const unique=Math.round(count*(1-ratio));
 estimate.replaceChildren(heading('Storage model'),line('Unique records',fmt(unique)),line('Three variants',fmt(unique*all/1000)+' MB'),line('One full pass',fmt(count*kb/1000)+' MB'))
}
volume(()=>{results.replaceChildren();forecast()});
let condition='';
listener=nearby=>{
 const key=[film,phone,frame.clientWidth,frame.clientHeight,count,open].join();
 if(condition!==key){results.replaceChildren();condition=key}
 for(const i of nearby)paintTile(i,0);enlarge(1);
 statsBox.replaceChildren(heading('Mounted elements'),stats(['Mounted',fmt(tileMap.size)],['In view',fmt(seen.length)]))
};
function measure(){
 stopGlide();const saved=windowed,sets=[[],[]],sizes=[];
 for(const mode of [0,1,1,0,0,1]){
  windowed=!!mode;track.replaceChildren();tileMap.clear();void track.offsetWidth;
  const start=performance.now();draw(false);void track.lastChild.offsetHeight;
  sets[mode].push(performance.now()-start);sizes[mode]=tileMap.size;
 }
 windowed=saved;track.replaceChildren();tileMap.clear();draw(false);
 results.replaceChildren(txt(t('Measured at item')+' '+fmt(current+1),'muted'),...sets.map((list,i)=>line(i?'Windowed':'All nodes',fmt(sizes[i])+' · '+fmt(list.sort((a,b)=>a-b)[1])+' ms')))
}
side.append(controls('Rendering',['All nodes','Windowed'],1,i=>{windowed=!!i;layoutStage()}),statsBox,button('Measure both',measure,'primary'),results,
 info('Measurement limits','Median of three rebuilds at the same position in this browser. Includes DOM work and forced layout. Only nearby samples get images in either mode. Excludes network and paint. Results vary by device.'),
 dropdown('Repeated content',['0%','10%','30%','50%'],0,i=>{ratio=[0,.1,.3,.5][i];forecast()}),
 dropdown('Transfer tier',['Essential','Balanced','Enhanced'],1,i=>{quality=i;forecast()}),estimate,
 info('Projection limits','Average configured kilobytes across samples. Storage includes three versions per unique record. Transfer assumes every record requested once at the selected tier without cache. Excludes originals and backups.'));
statusLine.textContent=t('Scroll or drag. The horizontal strip wraps in both directions.');
forecast();layoutStage();
