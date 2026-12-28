import {launch} from '../launch-example.mjs';
import {checks} from './checks.mjs';
const samples=[['Sample 1',21,84,285],['Sample 2',33,110,390],['Sample 3',25,72,248],['Sample 4',28,98,351]];
const common={schema:2,lang:'en',project:'Test project',scope:'Offline simulation',notice:'Synthetic items and modeled transfers. No live service, device benchmark or customer data.',media:samples.map(([name,...kb])=>({name,kb}))};
const gallery={count:1500,sizes:[30,500,1500,5000,10000],layouts:['Gallery','Filmstrip']};
const launchData={schema:2,lang:'en',tool:'launch',project:'Test project',title:'Launch Report',scope:'Offline example · fictional plans',revision:'test-1',notice:'Illustrative only. No provider, account or production environment is connected.',launch};
const report={
 launch,
 title:'Project Report',scope:'Local demo · test-1',revision:'test-1',notice:'Synthetic low-level UI checks. No new site tests or external actions.',
 summary:'The quick transition keeps the selection in place. Real phone timing and recovery after checkout remain open.',
 findings:[
 {title:'Quick transition',module:'Performance',priority:'Required',result:'Pass',evidence:'Simulated',freshness:'Current',revision:'test-1',goal:'Fast is shorter than Normal with a stable target.',conditions:'Desktop 1180 × 950 · Synthetic test · Slide',actual:'The target stays in place.',impact:'The visitor can select another item without chasing a moving button.',source:'Synthetic input · Selection timing',method:'Generated timing fixture',limit:'Configured durations only. Playback cannot establish frame rate.',metric:'Configured duration',unit:'s',pair:[.85,.40],comparison:'Before and after changing Normal to Fast on the same build.',change:'Compare tempo settings on the same interaction.',tradeoff:'The preferred pace still needs a human review.'},
 {title:'Physical phone',module:'Performance',priority:'Preferred',result:'Pending',evidence:'Untested',freshness:'Current',revision:'test-1',goal:'Check first useful interaction on a real phone.',conditions:'Physical device on a mobile connection',actual:'No hardware timing available.',impact:'A narrow viewport alone cannot show how the site feels on a phone.',source:'Screen fit · Emulation only',method:'No physical run',limit:'Real device performance remains unknown.',next:'Try the critical path on a representative phone.'},
 {title:'Catalog storage',module:'Scale',priority:'Stretch',result:'Pending',evidence:'Estimated',freshness:'Current',revision:'test-1',goal:'Estimate additional storage for 500 products.',conditions:'Synthetic scenario · 500 unique items',actual:'200 MB before backups and temporary files.',impact:'This rough budget helps size the next trial.',source:'Illustrative planning assumption',method:'500 × 400 decimal KB per item',limit:'No measured production capacity or actual product sample.',next:'Replace the assumption with a permitted product sample.'},
 {title:'Retry after timeout',module:'Recovery',priority:'Required',result:'Pending',evidence:'Untested',freshness:'Current',revision:'test-1',goal:'Reconcile an ambiguous submission before resending.',conditions:'Order confirmation · lost acknowledgement',actual:'No order service connected.',impact:'A second submission could repeat a purchase.',source:'Order flow · Demo cart',method:'Scope review only',limit:'A local cart message does not verify checkout.',next:'Use an isolated test double and verify one order per operation.'}
 ],
 actions:[
 {title:'Check the pending order flow',reason:'Confirm the outcome before retrying.',check:'Retry after timeout',priority:'Important',cost:'Use a local test double first.',visual:'Keep the cart visible and explain the pending state.'},
 {title:'Try the phone journey',reason:'Compare touch and virtual keyboard behavior.',check:'Physical phone',priority:'Recommended',cost:'Use an available device.',visual:'Preserve the selected item on return.'},
 {title:'Review the palette',reason:'Decide whether the choices stay readable.',check:'Art direction',priority:'Recommended',cost:'Use existing captures.',visual:'Affects the selected state.'}
 ]
};

const modules={
 quality:{title:'Quality test'},
 scalability:{...gallery,title:'Scale test'},
 'real-world':{...gallery,title:'Network test'},
 recovery:{title:'Recovery test',layouts:['Admin','Visitor'],collection:'Sample group',count:1500},
 'project-report':{...report,fidelity:checks}
};
export const fixture=tool=>structuredClone(tool==='launch'?launchData:{...common,...modules[tool],tool});
