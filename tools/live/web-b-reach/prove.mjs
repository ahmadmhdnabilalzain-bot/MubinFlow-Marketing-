// Opens the built order in headless Chromium and reads what the three
// blocks did: numbers and states only, no look is judged (4tr).
//   node --import tsx tools/live/web-b-reach/prove.mjs <build> <out>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { AR, EN } from './order.mjs';
import { correlation, profile } from './ink.mjs';

const rq = createRequire(import.meta.url);
const { chromium } = rq('playwright');
const dir = path.resolve(process.argv[2]);
const BRAND = path.resolve(import.meta.dirname, '..', '..', '..',
  'packages/brand-kit/fonts');
const out = path.resolve(process.argv[3]);
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript',
  '.png': 'image/png', '.json': 'application/json', '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary', '.ttf': 'font/ttf' };
const REF = (font, lang, text) => `<!doctype html><meta charset="utf-8">` +
  `<style>@font-face{` +
  `font-family:B;src:url(/${font})}body{margin:0;background:#161412;` +
  `color:#f4ead8;font:44px B;display:flex;align-items:center;` +
  `justify-content:center;height:150px;white-space:nowrap}</style>` +
  `<p dir="auto" lang="${lang}">${text}</p>`;
const srv = http.createServer((q, r) => {
  const ask = new URL(q.url, 'http://x');
  if (ask.pathname === '/__ref') {
    r.setHeader('content-type', 'text/html');
    return r.end(REF(ask.searchParams.get('font'), ask.searchParams.get(
      'lang'), ask.searchParams.get('text')));
  }
  let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])
    .replace(/\/$/, '/index.html'));
  // the reference page sets the same words in the brand font
  if (!fs.existsSync(f)) f = path.join(BRAND, path.basename(f));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404;
    return r.end(); }
  r.setHeader('content-type', TYPE[path.extname(f)] ?? 'text/plain');
  r.end(fs.readFileSync(f));
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;
const result = {};
const wait = (p, ms) => p.waitForTimeout(ms);

// records every Web Audio call the page makes, so a sound is proved by
// what was scheduled, not by what is heard
const SPY = () => {
  const log = { ctxs: 0, starts: [], loops: 0, ramps: 0 };
  window.__audio = log;
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(...a) { super(...a); log.ctxs += 1; }
    createBufferSource() {
      const s = super.createBufferSource();
      const start = s.start.bind(s);
      s.start = (...a) => { log.starts.push({ loop: s.loop,
        seconds: s.buffer ? +s.buffer.duration.toFixed(3) : 0 });
      if (s.loop) log.loops += 1; return start(...a); };
      return s;
    }
    createGain() {
      const g = super.createGain();
      const ramp = g.gain.linearRampToValueAtTime.bind(g.gain);
      g.gain.linearRampToValueAtTime = (...a) => { log.ramps += 1;
        return ramp(...a); };
      return g;
    }
  };
};

async function open(b, opt, name) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 },
    ...opt });
  const p = await ctx.newPage();
  const seen = { errors: [], csp: [], requests: [] };
  p.on('pageerror', (e) => seen.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && seen.errors.push(m.text()));
  p.on('request', (r) => seen.requests.push(r.url()));
  await p.addInitScript(SPY);
  await p.addInitScript(() => document.addEventListener(
    'securitypolicyviolation', (e) => (window.__csp ??= []).push(
      `${e.violatedDirective} ${e.blockedURI}`)));
  await p.goto(url);
  await p.waitForFunction(() => window.__mf?.done, null, { timeout: 20000 });
  seen.name = name;
  return { p, seen };
}

const states = (p) => p.evaluate(() => Object.fromEntries(
  [...document.querySelectorAll('[data-mf-block]')].map((h, i) => [
    `${h.dataset.mfBlock}#${i}`, { state: h.dataset.mfState,
      why: h.dataset.mfWhy ?? '' }])));

async function msdf(p, b) {
  const hosts = await p.$$('[data-mf-block="msdf-text"]');
  const res = [];
  const ctx = await b.newContext({ viewport: { width: 1000, height: 300 } });
  const ref = await ctx.newPage();
  for (const [i, h] of hosts.entries()) {
    const text = i === 0 ? EN : AR;
    const shot = path.join(out, `msdf-${i === 0 ? 'en' : 'ar'}.png`);
    await h.screenshot({ path: shot });
    const box = await h.boundingBox();
    const info = await h.evaluate((e) => ({ canvases: e.querySelectorAll(
      'canvas').length, dir: getComputedStyle(e).direction }));
    // the same words as real text in the same font, white on the same dark
    const font = i === 0 ? 'Inter-Regular.otf' : 'NotoSansArabic-Regular.ttf';
    await ref.setViewportSize({ width: Math.round(box.width), height: 150 });
    await ref.goto(`${url}__ref?font=${font}&lang=${i ? 'ar' : 'en'}`
      + `&text=${encodeURIComponent(text)}`);
    await ref.evaluate(() => document.fonts.ready);
    const refShot = path.join(out, `dom-${i === 0 ? 'en' : 'ar'}.png`);
    await ref.screenshot({ path: refShot, clip: { x: 0, y: 0,
      width: Math.round(box.width), height: 150 } });
    const [a, c] = [await profile(shot), await profile(refShot)];
    res.push({ text, canvases: info.canvases, hostBox: [box.width, box.height],
      inkPixels: a.ink, domInkPixels: c.ink,
      columnCorrelation: correlation(a, c), drawnSpan: a.span,
      realSpan: c.span });
  }
  await ctx.close();
  return res;
}

async function ar(p, seen) {
  await p.waitForFunction(() => {
    const m = document.querySelector('model-viewer');
    const n = document.querySelector('.mf-ar__note')?.textContent ?? '';
    return (m && m.loaded) || /could not|لم يتم/.test(n);
  }, null, { timeout: 25000 }).catch(() => undefined);
  await wait(p, 600);
  const r = await p.evaluate(() => {
    const m = document.querySelector('model-viewer');
    const root = document.querySelector('.mf-ar');
    return { form: root?.dataset.form, element: !!m,
      defined: !!customElements.get('model-viewer'),
      loaded: m?.loaded ?? false, canActivateAR: m?.canActivateAR ?? null,
      arAttr: m?.getAttribute('ar-modes') ?? null,
      button: (() => { const b = root?.querySelector('.mf-ar__btn');
        return b ? { hidden: b.hidden, text: b.textContent } : null; })(),
      note: root?.querySelector('.mf-ar__note')?.textContent ?? '',
      scripts: document.scripts.length,
      scriptSrc: [...document.scripts].map((s) => s.getAttribute('src')) };
  });
  const host = await p.$('[data-mf-block="ar-viewer"]');
  await host.screenshot({ path: path.join(out, 'ar.png') });
  return { ...r, foreignRequests: seen.requests.filter((u) =>
    !u.startsWith(url) && !u.startsWith('blob:') && !u.startsWith('data:')) };
}

async function audio(p, seen) {
  const wav = () => seen.requests.filter((u) => u.endsWith('.wav'));
  const before = { wavRequests: wav().length,
    toggle: await p.evaluate(() => {
      const b = document.querySelector('button.mf-audio');
      return b ? { text: b.textContent, pressed: b.getAttribute(
        'aria-pressed') } : null; }),
    ctxs: await p.evaluate(() => window.__audio.ctxs) };
  await p.click('button.mf-audio');
  await wait(p, 1500);
  const afterToggle = await p.evaluate(() => ({ ...window.__audio,
    pressed: document.querySelector('button.mf-audio')
      .getAttribute('aria-pressed') }));
  const wavsAfter = wav().map((u) => path.basename(u)).sort();
  await p.click('#roast'); await wait(p, 300);
  await p.hover('.card'); await wait(p, 600);
  await p.evaluate(() => window.scrollTo(0, (document.documentElement
    .scrollHeight - innerHeight) * 0.5));
  await wait(p, 900);
  const end = await p.evaluate(() => window.__audio);
  return { before, afterToggle, wavFiles: wavsAfter,
    played: end.starts.filter((s) => !s.loop).length,
    bedLoops: end.loops, duckRamps: end.ramps,
    starts: end.starts, contexts: end.ctxs };
}

const b = await chromium.launch({ args: ['--use-gl=swiftshader',
  '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'
] });
{
  const { p, seen } = await open(b, {}, 'normal');
  result.normal = { states: await states(p) };
  result.normal.msdf = await msdf(p, b);
  result.normal.ar = await ar(p, seen);
  result.normal.audio = await audio(p, seen);
  result.normal.csp = await p.evaluate(() => window.__csp ?? []);
  result.normal.errors = seen.errors;
  await p.screenshot({ path: path.join(out, 'page.png'), fullPage: true });
}
{
  const { p, seen } = await open(b, { reducedMotion: 'reduce' }, 'reduced');
  const o = { states: await states(p) };
  o.msdfCanvases = await p.evaluate(() => document.querySelectorAll(
    '[data-mf-block="msdf-text"] canvas').length);
  o.msdfWordsKept = await p.evaluate(() => [...document.querySelectorAll(
    '[data-mf-block="msdf-text"]')].map((e) => e.textContent.trim()));
  o.arForm = await p.evaluate(() => ({ form: document.querySelector(
    '.mf-ar')?.dataset.form, viewer: !!document.querySelector(
    'model-viewer'), poster: !!document.querySelector('.mf-ar img') }));
  o.audio = await p.evaluate(() => ({ toggle: !!document.querySelector(
    'button.mf-audio'), ctxs: window.__audio.ctxs }));
  o.wavBeforeToggle = seen.requests.filter((u) => u.endsWith('.wav')).length;
  o.errors = seen.errors;
  result.reduced = o;
}
fs.writeFileSync(path.join(out, 'numbers.json'),
  JSON.stringify(result, null, 1));
console.log(JSON.stringify(result, null, 1));
await b.close(); srv.close();
