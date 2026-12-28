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
// An absent sample carries no invented visual content.
function art(i,tier=1){
 const a=assets[mod(i,assets.length)];
 if(!a.images){
  const n=box('art placeholder',t('No image supplied'));
  n.setAttribute('role','img');
  n.setAttribute('aria-label',a.name+' · '+t('No image supplied'));
  return n;
 }
 const n=el('img','art');n.alt=a.name;n.draggable=false;n.decoding='async';
 n.src=a.images[tier];return n;
}
document.documentElement.lang=data.lang;
document.title=data.project+' · '+t(data.title);
document.querySelector('h1').textContent=t(data.title);
document.querySelector('#brand').textContent='Web Reframe  /  '+data.project;
document.querySelector('#scope').textContent=data.scope;
document.querySelector('footer').textContent=data.notice;
