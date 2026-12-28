// Rebuild the public examples into a fresh directory. Keep private fixtures elsewhere.
import {launch} from './launch-example.mjs';
import {execFileSync} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join} from 'node:path';
const root=fileURLToPath(new URL('../skills/web-reframe/',import.meta.url));
if(!process.argv[2])throw Error('Supply a fresh directory');
const dest=resolve(process.argv[2]);
await mkdir(dest);
const run=(name,...args)=>execFileSync(process.execPath,[join(root,'scripts',name+'.mjs'),...args],{stdio:'inherit'});
const samples=[['Gayo',21,84,285],['Toraja',33,110,390],['Kintamani',25,72,248],['Flores',28,98,351]];
const common={schema:2,lang:'en',project:'Sela',scope:'Offline simulation',notice:'Illustrative coffee cards and modeled transfers. No live service, device benchmark or customer data.',media:samples.map(([name,...kb])=>({name,kb}))};
const gallery={count:1500,sizes:[30,500,1500,5000,10000],layouts:['Gallery','Filmstrip']};
const launchData={schema:2,lang:'en',tool:'launch',project:'Sela',title:'Launch Report',scope:'Offline example · fictional plans',revision:'coffee-1',notice:'Illustrative only. No provider, account or production environment is connected.',launch};
await writeFile(join(dest,'launch.json'),JSON.stringify(launchData,null,2),{flag:'wx'});
run('compose-tool','launch',join(dest,'launch.json'),join(dest,'launch.html'));
const report={
 launch,
 title:'Project Report',scope:'Local demo · coffee-1',revision:'coffee-1',notice:'Archived Sela checks and separate planning examples. No new site tests or external actions.',
 summary:'The quick transition keeps the selection in place. Real phone timing and recovery after checkout remain open.',
 findings:[
 {title:'Quick transition',module:'Performance',priority:'Required',result:'Pass',evidence:'Verified',freshness:'Current',revision:'coffee-1',goal:'Fast is shorter than Normal with a stable target.',conditions:'Desktop 1180 × 950 · Sand · Flavor finder · Slide',actual:'The target stays in place.',impact:'The visitor can select another coffee without chasing a moving button.',source:'tests/record-sela.mjs · Coffee switch',method:'Animation timeline sampled in Edge',limit:'Configured durations only. Playback cannot establish frame rate.',metric:'Configured duration',unit:'s',pair:[.85,.40],comparison:'Before and after changing Normal to Fast on the same build.',change:'Compare tempo settings on the same interaction.',tradeoff:'The preferred pace still needs a human review.'},
 {title:'Physical phone',module:'Performance',priority:'Preferred',result:'Pending',evidence:'Untested',freshness:'Current',revision:'coffee-1',goal:'Check first useful interaction on a real phone.',conditions:'Physical device on a mobile connection',actual:'No hardware timing available.',impact:'A narrow viewport alone cannot show how the site feels on a phone.',source:'Screen fit · Emulation only',method:'No physical run',limit:'Real device performance remains unknown.',next:'Try the critical path on a representative phone.'},
 {title:'Catalog storage',module:'Scale',priority:'Stretch',result:'Pending',evidence:'Estimated',freshness:'Current',revision:'coffee-1',goal:'Estimate additional storage for 500 products.',conditions:'Synthetic scenario · 500 unique items',actual:'200 MB before backups and temporary files.',impact:'This rough budget helps size the next trial.',source:'Illustrative planning assumption',method:'500 × 400 decimal KB per item',limit:'No measured production capacity or actual product sample.',next:'Replace the assumption with a permitted product sample.'},
 {title:'Retry after timeout',module:'Recovery',priority:'Required',result:'Pending',evidence:'Untested',freshness:'Current',revision:'coffee-1',goal:'Reconcile an ambiguous submission before resending.',conditions:'Order confirmation · lost acknowledgement',actual:'No order service connected.',impact:'A second submission could repeat a purchase.',source:'Cart boundary · Demo cart',method:'Scope review only',limit:'A local cart message does not verify checkout.',next:'Use an isolated test double and verify one order per operation.'}
 ],
 actions:[
 {title:'Check the pending order flow',reason:'Confirm the outcome before retrying.',check:'Retry after timeout',priority:'Important',cost:'Use a local test double first.',visual:'Keep the cart visible and explain the pending state.'},
 {title:'Try the phone journey',reason:'Compare touch and virtual keyboard behavior.',check:'Physical phone',priority:'Recommended',cost:'Use an available device.',visual:'Preserve the selected coffee on return.'},
 {title:'Review the palette',reason:'Decide whether the choices stay readable.',check:'Art direction',priority:'Recommended',cost:'Use existing captures.',visual:'Affects the selected state.'}
 ]
};
run('compose-report','--extract',join(dest,'fidelity.json'));
for(const [tool,settings] of Object.entries({
 quality:{title:'Adaptive Quality'},
 scalability:{...gallery,title:'Scalability Lab'},
 'real-world':{...gallery,title:'Real-World Simulation Lab'},
 recovery:{title:'Recovery Lab',layouts:['Admin','Visitor'],collection:'Seasonal blends',count:1500,notice:'All cases and stored items are synthetic. No account, storage or transaction is changed.'},
 'project-report':report
})){
 const json=join(dest,tool+'.json');
 await writeFile(json,JSON.stringify({...common,...settings,tool},null,2),{flag:'wx'});
 run('compose-tool',tool,json,join(dest,tool+'.html'),...tool==='project-report'?[join(dest,'fidelity.json')]:[])
}
