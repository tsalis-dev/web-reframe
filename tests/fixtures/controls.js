// Exercise locks, paging and draft portability. No product artwork.
const project=(()=>{
 const items=['Item A','Item B','Item C'];
 const field=(label,...choices)=>({label,choices});
 const dir=(name,layout,motion)=>({name,tradeoff:name,values:{layout,motion,palette:'Default',speed:'Normal'}});
 return {
  id:'controls',revision:'test-1',name:'Control test',task:'Choose Item B',count:items.length,
  shared:{palette:field('Surface','Default','Alternate'),motion:field('Motion','None','Dissolve','Slide','Focus'),speed:field('Tempo','Slow','Normal','Fast')},
  pages:[
   {title:'Browse',check:'Choose B',fields:{layout:field('View','Forward','Cycle','Direct')},directions:[
    dir('Forward','Forward','Dissolve'),dir('Cycle','Cycle','Slide'),dir('Direct','Direct','Dissolve')]},
   {title:'Item details',check:'Preserve B',fields:{layout:field('View','Brief','Extended')},directions:[
    dir('Brief','Brief','Focus'),dir('Extended','Extended','Dissolve')]}
  ],
  next:{choices:['None','Inspect selection'],open:['Choose an action','Confirm the selection']},
  css:'#stage{height:300px;background:Canvas;color:CanvasText;touch-action:pan-y}#stage .frame{padding:1rem}#stage button{border:1px solid;padding:4px;margin:3px}',
  scene({page,item,values}){
   const choice=(id,label,focus=false)=>'<button data-action="'+id+'"'+(focus?' data-return':'')+'>'+label+'</button>';
   const options=values.layout==='Direct'?items.map((_,i)=>choice('pick'+i,'Pick '+(i+1))).join(''):
    (values.layout==='Cycle'?choice('prev','Previous item'):'')+choice('next','Next item');
   const actions=page?choice('back','Back',true):options+choice('open','Open',true);
   return {label:items[item],html:'<p class="name">'+items[item]+'</p>'+actions,moving:'.name'};
  },
  keys:({page})=>page?{Escape:'back'}:{ArrowRight:'next',ArrowLeft:'prev'},
  act(action,{item}){
   if(action==='back'||action==='open')return {page:Number(action==='open')};
   const dir=action==='prev'?-1:1;
   return {item:action.startsWith('pick')?Number(action[4]):(item+dir+items.length)%items.length,dir};
  }
 }
})();
