// Synthetic playback markers, never measurements or customer captures.
const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const panel=label=>({label,alt:'Synthetic pixel',frames:[0,50,850].map(ms=>({ms,image:pixel}))});
const view=(label,extra={})=>({label,status:'Unverified',evidence:'Unavailable',action:'Exercise '+label,
 expected:'Observe an outcome.',actual:'No live test.',conditions:'Offline only',source:'Test fixture',next:'Check the real project.',...extra});
export const checks={
 schema:1,project:'Test project',revision:'test-1',scope:'Component checks',provenance:'Synthetic UI tests only',
 checks:[
  {title:'Selection timing',kind:'motion',views:[view('Timeline',{panels:[panel('One'),panel('Two')],limit:'Synthetic frames',evidence:'Illustration'})]},
  {title:'Art direction',kind:'visual',views:[view('Review',{status:'Needs Review',evidence:'User feedback',limit:'Test only'})]},
  {title:'Input',kind:'interaction',views:[view('Keyboard'),view('Touch')]},
  {title:'Screen fit',kind:'responsive',views:[view('Wide'),view('Narrow')]},
  {title:'Return path',kind:'experience',views:[view('Return')]},
  {title:'Order flow',kind:'functional',views:[view('Draft'),view('Live checkout')]}
 ]
};
