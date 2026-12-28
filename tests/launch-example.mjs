// All design choices, prices and release records are fictional.
const editor={title:'Catalog editor',access:'Private',detail:'Staff choose the coffees and descriptions. Keep tasting notes in draft until reviewed.'};
const browser={title:'Coffee finder',access:'Public',detail:'Visitors browse approved coffees. Cart selections stay on the device.'};
const files={title:'Release files',access:'Public',detail:'A versioned catalog and artwork. No live inventory or order backend.'};
const map=[
 {name:'Today',basis:'Sela · local demonstration',tradeoff:'Visitors can try the finder on this device. There is no published destination.',growth:'Decide whether customers need fresh stock counts.',
 routes:[{name:'Visit',steps:[{title:'Local page',access:'Local',detail:'Illustrative products and a simulated cart.'},browser]}],
 changes:['Keep the flavor selection and return path.','Replace example products and confirm the buying journey.']},
 {name:'Publish files',basis:'Proposal A · occasional changes',tradeoff:'The owner publishes a fresh catalog after edits. Browsing continues while the editor is offline.',growth:'Revisit if availability must update between releases.',
 routes:[{name:'Publish',steps:[editor,{title:'Export selection',access:'Operator',detail:'Generate a clean snapshot from approved products only.'},files]},{name:'Visit',steps:[files,browser]}],
 changes:['Add an approved export step.','Verify a withdrawn coffee disappears from old public paths.','Keep a compatible release for reversal.']},
 {name:'Hosted catalog',basis:'Proposal B · frequent changes',tradeoff:'Staff edit online. Live updates add account, uptime and backup responsibilities.',growth:'Watch request bursts and database response time.',
 routes:[{name:'Update',steps:[editor,{title:'Managed catalog',access:'Private',detail:'Retain changes across restarts and restrict writes to staff.'}]},{name:'Visit',steps:[{title:'Published feed',access:'Public',detail:'Supply only approved products and current availability.'},browser]}],
 changes:['Move approved records and verify product counts.','Test access, stale stock, interrupted edits and restore.']}
];
const costs={currency:'credits',scenarios:['Current','Expected','Growth','Peak month'],
 limits:'Fictional rates per month. Demand assumes 6 MB per visit. Excludes domain, setup and taxes. No live quote.',
 plans:[
  {name:'Capped delivery',base:0,source:'Illustration only · 1,000 to 10,000 visits at 6 MB each, decimal GB.',terms:'Traffic stops above the included allowance.',
   meters:[{name:'Traffic',unit:'GB',included:10,usage:[6,12,24,60],policy:'Stop'}]},
  {name:'Metered delivery',base:2,source:'Illustration only · each started 5 GB costs 3 credits.',terms:'Charges can grow with visits.',
   meters:[{name:'Traffic',unit:'GB',included:10,usage:[6,12,24,60],policy:'Bill',rate:3,block:5}]}
 ]};
const journey=[
 {name:'Arrive',action:'Open a shared coffee link on a phone.',expected:'The intended coffee and its price appear.',fallback:'Keep the product name and retry the missing image.',basis:'Planned mobile path · no live URL'},
 {name:'Choose',action:'Pick Fruit and explore the result.',expected:'The chosen flavor stays selected on return.',fallback:'Keep the previous selection while products reload.',basis:'Based on the local example'},
 {name:'Order',action:'Continue from the cart.',expected:'Show a confirmed outcome before clearing the cart.',fallback:'Check the existing order before sending again.',basis:'Proposed only · no order service'}];
const audit={target:'Sela · proposed storefront',complete:false,operation:'Planning only. No release attempted.',recovery:'Retain the previous files. Reconcile any accepted orders before changing versions.',followup:'The operator should verify a deep link and the cart after a release.',
 checks:[
  {name:'Catalog navigation',required:true,revision:'coffee-1',freshness:'Current',result:'Pass',evidence:'Simulated',proof:'Illustrative local visit. Production routing is unknown.',next:'Open a deep link on the candidate.'},
  {name:'Order confirmation',required:true,revision:'coffee-1',freshness:'Current',result:'Fail',evidence:'Simulated',proof:'In this scenario the cart has no checkout destination.',next:'Connect an approved test destination or revise the release scope.'},
  {name:'Sharing image',required:false,revision:'coffee-1',freshness:'Current',result:'Pending',evidence:'Untested',proof:'No sharing card reviewed.',next:'Check the public crop.'}
 ]};
export const launch={map,costs,journey,audit};
