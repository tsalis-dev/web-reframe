// A second domain with no shop assets, palettes, typography controls or cart.
const project=(()=>{
 const classes=['Morning stretch','Evening flow'];
 const shared={motion:{label:'Motion',choices:['Dissolve','Slide','None']},speed:{label:'Tempo',choices:['Slow','Normal','Fast']}};
 const variant=(name,layout,motion,tradeoff)=>({name,values:{layout,motion,speed:'Normal'},tradeoff});
 const pages=[
  {title:'Classes',fields:{layout:{label:'Browse by',choices:['Time','Level']}},
   directions:[variant('By time','Time','Slide','Step between sessions.'),variant('By level','Level','Dissolve','Choose a level directly.')],
   check:'Reach Evening flow by time or experience level.'},
  {title:'Class details',fields:{layout:{label:'Show',choices:['Time']}},
   directions:[variant('Session','Time','Dissolve','Review this class and return.')],
   check:'Return to the same session.'}
 ];
 return {
  id:'arc',revision:'classes-1',name:'Arc Studio',count:2,pages,shared,
  task:'Find Evening flow and check the class time.',
  css:'#stage{height:360px;touch-action:pan-y;background:#172639;color:white} #stage .frame{padding:7%;background:#172639} #stage button{background:white;color:#172639;padding:12px;border-radius:4px;margin:4px}',
  conflict(v){if(v.layout==='Level'&&v.motion==='Slide')return 'Level has no time axis. Try Dissolve or select Time.'},
  scene({page,item,values}){
   const title=classes[item];
   const controls=page?'<button data-action="back" data-return>Return to classes</button>':
    (values.layout==='Level'?'<button data-action="first">New</button><button data-action="last">Experienced</button>':
    '<button data-action="step">Next session</button>')+'<button data-action="open" data-return>Class details</button>';
   return {label:title,html:'<p>ARC STUDIO</p><h2>'+title+'</h2><p>'+(page?['08:30','18:00'][item]+' · Studio 2':'Pick a session')+'</p>'+controls}
  },
  keys:({page})=>page?{Escape:'back'}:{ArrowRight:'step',ArrowLeft:'step'},
  act(a,{item}){
   if(a==='open')return {page:1};
   if(a==='back')return {page:0,dir:-1};
   return {item:a==='step'?1-item:Number(a==='last')}
  }
 }
})();
