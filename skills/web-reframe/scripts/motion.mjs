// Browser input is the stimulus. Programmatic positioning is only for finding hover targets.
import { randomUUID } from 'node:crypto';

function arm({key, duration, event, selector, rows}) {
  const round = n => Math.round(n * 100) / 100;
  function element() {
    const el = selector && document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    const clip = s.clipPath;
    const images = rows ? Array.from(el.querySelectorAll('img')).slice(0, 4) : [];
    return {
      rect: [r.x, r.y, r.width, r.height].map(round),
      opacity: +s.opacity, visibility: s.visibility, transform: s.transform,
      clip: clip.startsWith('url(') ? 'url' : clip.slice(0, 140),
      layers: images.map(img => {
        const style = getComputedStyle(img);
        return {opacity: +style.opacity, transform: style.transform};
      })
    };
  }
  const sample = ms => ({ms, x: scrollX, y: scrollY, element: element()});
  // Chromium may scroll before delivering a passive listener. Keep the pre-input position.
  const trial = {before: sample(null), events: [], frames: []};
  let start;
  const elapsed = () => round(performance.now() - start);
  function frame() {
    const ms = elapsed();
    trial.frames.push(sample(ms));
    if (ms < duration) requestAnimationFrame(frame);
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
      requestAnimationFrame(frame);
    }
    const detail = rows
      ? {row: Array.from(document.querySelectorAll(rows)).findIndex(r => r.contains(e.target))}
      : {deltaY: e.deltaY, mode: e.deltaMode};
    trial.events.push({ms: round(now - start), ...detail});
  }
  window[key] = trial;
  window.addEventListener(event, record, {passive: true, capture: true});
}

function summarize(trial, action) {
  const {before, atInput, events, frames} = trial;
  const samples = [atInput, ...frames], end = samples.at(-1);
  const dy = end.y - before.y;
  let lastChangeMs = null, maxGapMs = 0, previousY = before.y, previousMs = 0;
  for (const f of samples) {
    if (f.y !== previousY) lastChangeMs = f.ms;
    maxGapMs = Math.max(maxGapMs, f.ms - previousMs);
    previousMs = f.ms;
    previousY = f.y;
  }
  const quietEnd = end.ms - (lastChangeMs ?? 0) >= 150;
  const gaps = maxGapMs > 80;
  const monotonic = samples.every((f, i) =>
    (f.y - (samples[i-1] ?? before).y) * Math.sign(dy) >= 0);
  const progress = fraction => {
    if (!dy || !quietEnd || gaps || !monotonic || events.length !== 1 || action === 'interrupt') return null;
    return samples.find(f => (f.y - before.y) / dy >= fraction).ms;
  };
  return {
    action, dy, dx: end.x - before.x, positionsY: new Set([before.y, ...samples.map(f => f.y)]).size,
    lastChangeMs, quietEnd, maxGapMs: Math.round(maxGapMs), gaps,
    t50Ms: progress(0.5), t90Ms: progress(0.9), inputs: events.length
  };
}

async function trace(page, options, send) {
  const key = randomUUID();
  await page.evaluate(arm, {key, ...options});
  await send();
  await page.waitForFunction(k => window[k]?.done, key, {timeout: options.duration + 5000});
  return page.evaluate(k => {
    const trial = window[k];
    delete window[k];
    return trial;
  }, key);
}

async function hoverTrials(page, {hover, preview, duration}) {
  const rows = page.locator('css=' + hover);
  await page.mouse.move(1, 1);
  await rows.first().evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}));
  await page.waitForTimeout(1500);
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
  const trials = [];
  async function move(action, point, expectedRow, ms = duration) {
    const trial = await trace(page, {duration:ms, event:'mousemove', selector:preview, rows:hover},
      () => page.mouse.move(...point));
    trials.push({action, point, expectedRow, hit:trial.events.at(-1).row === expectedRow, ...trial});
  }
  await move('enter', points[0], 0);
  await move('move-and-hold', points[1], 0);
  if (points[2]) {
    await move('switch', points[2], 1);
    await move('return-briefly', points[1], 0, 80);
    await move('switch-again', points[2], 1);
  }
  await move('leave', [1,1], -1);
  return trials;
}

export async function measureMotion(page, options) {
  const {viewport, delta, duration, selector, hover} = options;
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  const position = () => page.evaluate(() => ({x:scrollX, y:scrollY,
    maxY: Math.max(0, document.scrollingElement.scrollHeight - innerHeight)}));
  const idle = [await position()];
  await page.waitForTimeout(350);
  idle.push(await position());
  const wheel = [];
  for (const [action, amount] of [['down',delta], ['up',-delta], ['interrupt',delta]]) {
    const trial = await trace(page, {duration, event:'wheel', selector}, async () => {
      await page.mouse.wheel(0, amount);
      if (action === 'interrupt') {
        await page.waitForTimeout(100);
        await page.mouse.wheel(0, -amount);
      }
    });
    wheel.push({summary:summarize(trial, action), ...trial});
  }
  const report = {options, idle, wheel,
    limits:'Headless mouse input. Summaries describe document Y only. Inspect gaps, boundaries, event counts, frames and visible changes. No physical-device inference.'};
  if (hover) report.hover = await hoverTrials(page, options);
  return report;
}
