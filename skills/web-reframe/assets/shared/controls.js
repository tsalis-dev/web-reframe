const data=JSON.parse(document.getElementById('config').textContent);
const t=s=>Object.hasOwn(data.labels||{},s)?data.labels[s]:s;
const mount=document.getElementById('mount'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
function el(tag,cls='',...kids){
 const n=document.createElement(tag);n.className=cls;n.append(...kids);return n;
}
const box=(cls,...kids)=>el('div',cls,...kids);
const txt=(s,cls='')=>el('p',cls,t(s));
const heading=s=>el('h3','',t(s));
const live=()=>{const n=box('muted');n.setAttribute('role','status');return n};
const fmt=n=>n.toLocaleString(data.lang,{maximumFractionDigits:3});
function button(s,action,cls=''){
 const b=el('button',cls,t(s));b.type='button';b.onclick=action;return b;
}
function controls(label,options,at,change){
 const group=box('seg');group.setAttribute('role','group');group.setAttribute('aria-label',t(label));
 const select=i=>Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 options.forEach((s,i)=>group.append(button(s,()=>{select(i);change(i)})));
 select(at);group.select=select;return group;
}
function dropdown(name,options,index,change){
 const s=el('select');options.forEach((o,i)=>s.add(new Option(t(o),i)));s.selectedIndex=index;
 s.onchange=()=>change(s.selectedIndex);return el('label','',t(name),s);
}
const stats=(...rows)=>box('stats',...rows.map(([k,v])=>box('stat',t(k),el('b','',String(v)))));
const line=(k,v,cls='')=>box('spread entry',el('span','',t(k)),el('b',cls,String(v)));
const info=(label,...items)=>el('details','',el('summary','',t(label)),...items.map(x=>txt(x)));
const rail=(v,cls='')=>{const n=box('rail '+cls,el('i'));n.fill=x=>n.firstChild.style.width=Math.max(0,Math.min(1,x))*100+'%';n.fill(v);return n};
const layout=()=>{const main=el('main'),side=el('aside');mount.append(box('layout',main,side));return [main,side]};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const mod=(x,n)=>(x%n+n)%n;
const assets=data.media||[];
// Draw original example products locally. An adapter can supply embedded image variants.
function art(i,tier=1){
 const a=assets[mod(i,assets.length)];
 const n=el('img','art');n.alt=a.name;n.draggable=false;n.decoding='async';
 if(a.images){n.src=a.images[tier];return n}
 const c=document.createElement('canvas');c.width=[200,480,900][tier];c.height=c.width*.75;
 const g=c.getContext('2d'),pal=[['#cad4b2','#254f3f','#f7d274'],['#dfa682','#933f2d','#f8dac3'],['#adbfdb','#273960','#eabde0'],['#efd492','#944b23','#efdcae']][mod(i,4)];
 g.scale(c.width/600,c.width/600);
 const bg=g.createLinearGradient(0,0,600,450);bg.addColorStop(0,pal[0]);bg.addColorStop(1,pal[2]);g.fillStyle=bg;g.fillRect(0,0,600,450);
 g.save();g.translate(297,223);g.rotate(-.12+mod(i,4)*.07);
 g.shadowColor='#24120955';g.shadowBlur=c.width*.035;g.shadowOffsetX=c.width*.05;g.shadowOffsetY=c.width*.05;
 g.fillStyle=pal[1];g.fillRect(-106,-163,212,325);g.shadowColor='transparent';
 g.fillStyle='#ffffff24';g.fillRect(-106,-162,212,17);g.fillRect(-106,145,212,16);
 g.fillStyle=pal[2];g.beginPath();g.arc(0,-24,70,0,Math.PI*2);g.fill();
 g.strokeStyle=pal[1];g.lineWidth=2;
 for(let j=0;j<11;j++){g.beginPath();g.ellipse(0,-24,68,6+j*5,.04*j,0,Math.PI*2);g.stroke()}
 g.textAlign='center';g.font='italic 35px Georgia';g.fillStyle='#fff';g.fillText(data.project,0,89,176);
 g.font='14px system-ui';g.fillText(a.name,0,119,178);g.restore();
 n.src=c.toDataURL('image/png');return n;
}
document.documentElement.lang=data.lang;
document.title=data.project+' · '+t(data.title);
document.querySelector('h1').textContent=t(data.title);
document.querySelector('#brand').textContent='Web Reframe  /  '+data.project;
document.querySelector('#scope').textContent=data.scope;
document.querySelector('footer').textContent=data.notice;
