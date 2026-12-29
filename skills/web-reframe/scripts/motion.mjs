// Browser input is the stimulus. Programmatic positioning is only for finding hover targets.
import { randomUUID } from 'node:crypto';

function arm({key, duration, event, selector, rows, scroller}) {
  const round = n => Math.round(n * 100) / 100;
  function element() {
    const el = selector && document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    const clip = s.clipPath;
    const images = rows ? Array.from(el.querySelectorAll('img')).slice(0, 4) : [];
    return {
      rect: [r.x, r.y, r.width, r.height].map(round),
      position:s.position, opacity: +s.opacity, visibility: s.visibility, transform: s.transform,
      clip: clip.startsWith('url(') ? 'url' : clip.slice(0, 140),
      layers: images.map(img => {
        const style = getComputedStyle(img);
        return {opacity: +style.opacity, transform: style.transform};
      })
    };
  }
  // Keep every scrollable ancestor under the stimulus, including chained scrollers.
  const panels = [];
  if (scroller) {
    const node = document.querySelector(scroller);
    if (node) panels.push(node);
  }
  let hit = document.elementFromPoint(innerWidth/2, innerHeight/2);
  for (; hit && hit !== document.scrollingElement; hit = hit.parentElement) {
    if ((hit.scrollHeight > hit.clientHeight || hit.scrollWidth > hit.clientWidth)
        && !panels.includes(hit)) panels.push(hit);
  }
  const sample = ms => ({
    ms, x:scrollX, y:scrollY, element:element(),
    panels:panels.map(node => node.isConnected ? [node.scrollLeft,node.scrollTop] : null)
  });
  // Chromium may scroll before delivering a passive listener. Keep the pre-input position.
  const trial = {before: sample(null), events: [], frames: []};
  trial.scrollerMatched = scroller ? Boolean(document.querySelector(scroller)) : null;
  let start, raf;
  const elapsed = () => round(performance.now() - start);
  function frame() {
    const ms = elapsed();
    trial.frames.push(sample(ms));
    if (ms < duration) raf = requestAnimationFrame(frame);
    else {
      window.removeEventListener(event, record, true);
      trial.done = true;
    }
  }
  function record(e) {
    if (!e.isTrusted) return;
    const now = performance.now();
    if (start === undefined) {
      start = now;
      trial.startMs = round(start);
      trial.atInput = sample(0);
      raf = requestAnimationFrame(frame);
    }
    const detail = rows
      ? {x:e.clientX, y:e.clientY, row: Array.from(document.querySelectorAll(rows)).findIndex(r => r.contains(e.target))}
      : {deltaX:e.deltaX, deltaY: e.deltaY, mode: e.deltaMode};
    trial.events.push({ms: round(now - start), ...detail});
  }
  window[key] = {trial, finish() {
    window.removeEventListener(event,record,true);
    cancelAnimationFrame(raf);
    delete window[key];
    return trial;
  }};
  window.addEventListener(event, record, {passive: true, capture: true});
}

// Summarize a channel separately. An element may follow a panel or stay pinned.
function channel(trial, action, read) {
  const {before,atInput,events,frames}=trial;
  const samples=[before,atInput,...frames].filter(Boolean);
  const points=samples.map(read);
  if(points.some(p=>!p) || points.length < 2) return null;
  const times=samples.map(f=>f.ms??0);
  const maxGapMs=Math.max(...times.slice(1).map((t,i)=>t-times[i]));
  function axis(index) {
    const values=points.map(p=>p[index]);
    const net=values.at(-1)-values[0];
    let last=null, travel=0, peakSpeed=0, peakAtMs=null;
    const speeds=[];
    for(let i=1;i<values.length;i++){
      const step=Math.abs(values[i]-values[i-1]);
      if(!step) continue;
      last=times[i];
      travel+=step;
      const dt=times[i]-times[i-1];
      if(dt>0)speeds.push({ms:times[i],speed:step/dt});
      if(dt>0 && step/dt>peakSpeed){peakSpeed=step/dt;peakAtMs=last}
    }
    const quiet=times.at(-1)-(last??0)>=150;
    const valid=trial.done && net && Math.abs(travel-Math.abs(net))<0.05 &&
      events.length===1 && action!=='interrupt' && quiet && maxGapMs<=80;
    const cross=n=>valid?times[values.findIndex(v=>(v-values[0])/net>=n)]:null;
    // Trends between sampled moving frames. No velocity estimate at event delivery.
    const slope=(a,b)=>a&&b&&b.ms>a.ms?Math.round(1e6*(b.speed-a.speed)/(b.ms-a.ms)):null;
    const peak=speeds.find(point=>point.ms===peakAtMs);
    const measured=valid&&speeds.length>=3;
    return {delta:net,travel,positions:new Set(values).size,lastChangeMs:last,quietEnd:quiet,
      peakPxPerSecond:peakSpeed?Math.round(1000*peakSpeed):null,peakAtMs,
      accelerationPxPerSecond2:measured?slope(speeds[0],peak):null,
      afterPeakPxPerSecond2:measured?slope(peak,speeds.at(-1)):null,
      t50Ms:cross(.5),t90Ms:cross(.9)};
  }
  const x=axis(0),y=axis(1);
  return {x,y,moved:Boolean(x.travel||y.travel),maxGapMs:Math.round(maxGapMs),gaps:maxGapMs>80};
}

function summarize(trial,action,selector){
  const doc=channel(trial,action,f=>[f.x,f.y]);
  const element=channel(trial,action,f=>f.element?.rect);
  const panels=trial.before.panels.map((_,i)=>channel(trial,action,f=>f.panels[i]));
  const frames=[trial.atInput,...trial.frames].filter(Boolean);
  const transformed=frames.some(f=>f.element && trial.before.element &&
    f.element.transform!==trial.before.element.transform);
  const sources=[];
  if(doc?.moved)sources.push('document');
  panels.forEach((panel,i)=>{if(panel?.moved)sources.push('panel:'+i)});
  if(element?.moved)sources.push('element');
  if(transformed)sources.push('transform');
  const position=trial.before.element?.position;
  const pinCandidate=element && !element.moved && (doc?.moved||panels.some(p=>p?.moved));
  const issues=[];
  if(trial.error)issues.push(trial.error);
  if(selector&&!element)issues.push('target unavailable');
  if(trial.scrollerMatched===false)issues.push('scroller missing');
  if(doc?.gaps)issues.push('frame gaps');
  if(trial.events.length!==(action==='interrupt'?2:1))issues.push('unexpected input count');
  if(!sources.length)issues.push('no measured travel, check edges, overlays and selectors');
  return {
    action,dy:doc?.y.delta??null,dx:doc?.x.delta??null,positionsY:doc?.y.positions??0,
    lastChangeMs:doc?.y.lastChangeMs??null,quietEnd:doc?.y.quietEnd??false,
    maxGapMs:doc?.maxGapMs??null,gaps:doc?.gaps??false,t50Ms:doc?.y.t50Ms??null,
    t90Ms:doc?.y.t90Ms??null,inputs:trial.events.length,
    document:doc,panels,element,transformed,sources,position,
    stationaryDuringTravel:Boolean(pinCandidate),issues,
    confidence:trial.error?'incomplete':issues.length?'limited':'observed'
  };
}

async function trace(page, options, send) {
  const key=randomUUID();
  await page.evaluate(arm,{key,...options});
  let error;
  try {
    await send();
    await page.waitForFunction(k=>window[k]?.trial.done,key,{timeout:options.duration+1600});
  } catch(e) { error=e.name==='TimeoutError'?'sampling timed out':'input interrupted' }
  const trial=await page.evaluate(k=>window[k]?.finish(),key).catch(()=>null);
  if(!trial) return {before:{panels:[]},events:[],frames:[],error:'page context lost'};
  if(error)trial.error=trial.events.length?error:'no trusted '+options.event+' event received';
  return trial;
}

async function hoverTrials(page, {hover, preview, duration}, trials) {
  const rows = page.locator('css=' + hover);
  await rows.first().evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}));
  await page.waitForTimeout(1500);
  const exit=await page.evaluate(css=>[[1,1],[innerWidth-2,innerHeight-2],[1,innerHeight-2],[innerWidth-2,1],[innerWidth/2,innerHeight-2]].find(([x,y])=>!document.elementFromPoint(x,y)?.closest(css)),hover);
  if(exit)await page.mouse.move(...exit);
  const points = [];
  for (let i = 0; i < Math.min(2, await rows.count()); i++) {
    const r = await rows.nth(i).boundingBox();
    if (!r) break;
    const y = r.y + r.height / 2;
    if (y < 0 || y >= page.viewportSize().height) break;
    const left = Math.max(0, r.x), right = Math.min(page.viewportSize().width, r.x + r.width);
    if (right <= left) break;
    if (!i) points.push([left + (right - left) * 0.35, y]);
    points.push([left + (right - left) * 0.6, y]);
  }
  if (!points.length) throw Error('First hover target is not visible. Check the intro and selector.');

  async function move(action, point, expectedRow, ms = duration) {
    const trial = await trace(page, {duration:ms, event:'mousemove', selector:preview, rows:hover},
      () => page.mouse.move(...point,{steps:action==='return-briefly'?2:6}));
    trials.push({action, point, expectedRow, hit:!trial.error && trial.events.at(-1)?.row === expectedRow, ...trial});
  }
  await move('enter', points[0], 0);
  await move('move-and-hold', points[1], 0);
  if (points[2]) {
    await move('switch', points[2], 1);
    await move('return-briefly', points[1], 0, 80);
    await move('switch-again', points[2], 1);
  }
  if(!exit)throw Error('No outside location for hover exit');
  await move('leave', exit, -1);

}

export async function measureMotion(page, options) {
  const {viewport, delta, duration, selector, hover} = options;
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  const position = () => page.evaluate(() => ({x:scrollX, y:scrollY,
    maxY: Math.max(0, document.scrollingElement.scrollHeight - innerHeight)}));
  const idle = [await position()];
  await page.waitForTimeout(350);
  idle.push(await position());
  const wheel = [], issues=[];
  const wheelInput=n=>options.axis==='x'?page.mouse.wheel(n,0):page.mouse.wheel(0,n);
  for (const [action, amount] of [['down',delta], ['up',-delta], ['interrupt',delta]]) {
    const trial = await trace(page, {duration, event:'wheel', selector,scroller:options.scroller}, async () => {
      await wheelInput(amount);
      if (action === 'interrupt') {
        await page.waitForTimeout(100);
        await wheelInput(-amount);
      }
    });
    wheel.push({summary:summarize(trial, action,selector), ...trial});
    if(trial.error){issues.push(action+': '+trial.error);break}
  }
  const report = {options, idle, wheel,issues,
    limits:'Headless mouse input. Top-level dy and timing describe document Y. Compare panels and element separately. Stationary geometry alone cannot establish pinning. Inspect gaps, boundaries, event counts, frames and visible changes. No physical-device inference.'};
  if(hover){
    report.hover=[];
    try{await hoverTrials(page,options,report.hover)}
    catch{issues.push('Hover unavailable. Check target visibility and selectors.')}
    for(const t of report.hover)if(!t.before.element&&!t.frames.some(f=>f.element))issues.push(t.action+': preview missing');
    for(const t of report.hover)if(!t.hit)issues.push(t.action+': '+(t.error||'unexpected target'));
  }
  report.partial=issues.length>0;
  return report;
}
