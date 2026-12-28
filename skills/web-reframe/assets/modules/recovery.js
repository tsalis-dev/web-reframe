const [main,side]=layout();
const admin=['Save failed','Disconnect','Reload','Invalid file','Storage full','Session expired','Lost response'];
const guest=['Offline','Thumbnail failed','Detail failed'];
let area=0,mode=1,issue=0,phase='',confirmed,failures,repeats,timer,active=0,healed=false;
const n=data.count,chunk=Math.min(8,Math.floor(n/5)),stage=box('stack'),notice=live(),actions=box('row'),choices=box('stack'),detail=live(),stateBox=box('card',notice,actions);
const selectFault=()=>choices.replaceChildren(controls('Failure',area?guest:admin,issue,i=>{issue=i;start()}));
main.append(box('spread',controls('Area',data.layouts,0,i=>{area=i;issue=0;selectFault();start()}),controls('Recovery',['Standard','Adaptive'],1,i=>{mode=i;start()})),stage,stateBox);
side.append(heading('Simulate a failure'),choices,button('Replay case',start),detail,info('Simulation limits','Each selection starts an isolated case. All recovery actions are simulated locally. No account changes, deletion, purchases or real writes occur.','The manual lost-response example deliberately illustrates the risk of a blind retry. Reconcile actual operations first.'));
function say(message,label,action,meaning){
 notice.textContent=t(message);actions.replaceChildren();if(label)actions.append(button(label,action,'primary'));
 detail.textContent=t(meaning)
}
function collection(){
 const missing=!healed&&(issue===0?(!mode||active>1):issue===1?active===0:!mode);
 const banner=box('stage',missing?'':art(active,healed?2:0),box('caption',el('strong','',assets[active].name),missing?t('Unavailable'):!healed&&issue===2?t('Preview only'):''));

 stage.replaceChildren(banner,box('spread',button('Previous',()=>{active=mod(active-1,assets.length);collection()}),fmt(active+1)+' / '+fmt(assets.length),button('Next',()=>{active=mod(active+1,assets.length);collection()})));
 if(healed)say('Recovered','Replay case',start,'Selection preserved');
 else say(guest[issue],issue?'Retry':'Reconnect',()=>{healed=true;collection()},issue===0?(mode?'Two cached items remain available.':'Cached items are unavailable.'):issue===1?'Only the first item failed.':mode?'Keep a preview while detail is unavailable.':'Detail unavailable without a fallback.')
}
const progress=rail(0),counters=box('stack'),amount=el('output');
function paint(){
 const total=confirmed.size+failures;
 amount.textContent=fmt(total)+' / '+fmt(n);progress.fill(total/n);
 counters.replaceChildren(stats(['Saved',fmt(confirmed.size)],['Pending',fmt(n-total)],['Failed',fmt(failures)],['Duplicates',fmt(repeats)]))
}
function continueJob(){
 if(phase==='running')return;
 phase='running';
 say('Processing remaining items','Pause',()=>{clearTimeout(timer);phase='pause';say('Paused','Resume',continueJob,'Confirmed items retained.')},'Only pending records are being processed.');
 const advance=()=>{
  const end=Math.min(n,confirmed.size+Math.ceil(n/65));
  for(let i=confirmed.size;i<end;i++)confirmed.add(i);
  paint();
  if(end<n)timer=setTimeout(advance,90);
  else{phase='done';say(repeats?'Extra copies need review':'All items accounted for','Replay case',start,repeats?'A blind retry repeated the last batch.':'The private draft stays unpublished.')}
 };
 advance()
}
function resolve(){
 if(phase!=='waiting')return;
 if(!mode){
  if(issue===6){repeats=chunk;for(let i=0;i<chunk;i++)confirmed.add(confirmed.size);continueJob();return}
  if(issue===2){phase='scan';say('Rescanning',null,null,'No checkpoint used.');timer=setTimeout(continueJob,1500);return}
  if(issue===1){say('Still offline','Reconnect and retry',continueJob,'Manual recovery required.');return}
  say('Retry failed','Replay case',start,'Repeating the operation did not fix the underlying issue.');return
 }
 if(issue===3){phase='kept';say('Private draft retained','Replay case',start,'The failed item remains available for later replacement.');return}
 if(issue===0||issue===6){
  phase='checking';say('Waiting for confirmation',null,null,'A second request is blocked.');
  timer=setTimeout(()=>{
   for(let i=0;i<chunk;i++)confirmed.add(confirmed.size);
   phase='verified';paint();say(issue===6?'Already committed':'Save confirmed','Resume',continueJob,'Only confirmed unique IDs enter the draft.')
  },850);return
 }
 continueJob()
}
function start(){
 clearTimeout(timer);active=0;healed=false;
 if(area){collection();return}
 phase='waiting';repeats=0;failures=+(issue===3);
 const initial=issue===3?n-1:Math.max(1,Math.floor(n*[.05,.55,.47,0,.7,.6,.37][issue]));
 confirmed=new Set(Array.from({length:initial},(_,i)=>i));
 stage.replaceChildren(box('stage',art(1,2),box('caption',el('strong','',data.collection),t('Private draft'))),box('spread',heading('Processed'),amount),progress,counters);
 paint();
 const hints=['Keep this tab open. The pending batch has not been saved.','Reconnect to resume from confirmed progress.','Restored the last checkpoint after a simulated reload.','One corrupt source has been isolated. Keep the rest or inspect it later.','Make room before resuming. Nothing is deleted.','Verify the same account before resuming.','Check committed IDs before repeating a write.'];
 const verbs=['Retry save','Simulate reconnect','Resume','Keep partial draft','Simulate free space','Simulate sign-in','Check draft'];
 if(mode)say(admin[issue],verbs[issue],resolve,hints[issue]);
 else say('Operation interrupted',issue===2?'Restart scan':'Try again',resolve,issue===6?'A blind retry may duplicate the last batch.':'Manual recovery required.')
}
selectFault();start();
