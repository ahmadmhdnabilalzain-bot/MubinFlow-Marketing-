// Pictures the section blocks as an order builds them, both languages,
// phone and desktop, into lab/w-blocks/. Also reads paint time, layout
// shift and sideways scroll. No model is called.
//   node tools/live/site-blocks-shoot.mjs [id,id] [--look night]
//     [--dir cinematic] [--widths 390,1440] [--out dir] [--photos]
//     [--frames]
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildBlocks } from '../fixtures/site-blocks.mjs';
import { launchQa } from '../lib/site-qa.mjs';
import { serve } from '../lib/site-qa-serve.mjs';
import { BLOCKS } from '../lib/site-build/blocks/index.mjs';

const args = process.argv.slice(2);
const flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const given = args[0] && !args[0].startsWith('--') ? args[0] : null;
const ids = given?.split(',') ?? [...Object.keys(BLOCKS), 'footer'];
const look = flag('--look') ?? 'sand';
const dir3 = flag('--dir')
  ?? (look === 'night' ? 'cinematic' : 'precision');
const widths = (flag('--widths') ?? '390,1440').split(',').map(Number);
const out = path.resolve(flag('--out') ?? 'lab/w-blocks');
fs.mkdirSync(out, { recursive: true });

const WATCH = `window.__l=0;window.__c=0;new PerformanceObserver((l)=>{for(
const e of l.getEntries())window.__l=e.startTime}).observe({type:
'largest-contentful-paint',buffered:true});new PerformanceObserver((l)=>{
for(const e of l.getEntries())if(!e.hadRecentInput)window.__c+=e.value})
.observe({type:'layout-shift',buffered:true})`;

// --frames: motion on, the screen as a visitor sees it part way through
const frames = args.includes('--frames');
// six places down the block, from its first edge in to its last word
async function framesOf(page, id, lang, w) {
  const [top, high, seen] = await page.$eval(`.blk-${id}`, (e) => [
    e.getBoundingClientRect().top + scrollY, e.offsetHeight, innerHeight]);
  const from = top - seen * 0.7;
  const to = Math.max(top, top + high - seen * 0.6);
  for (let i = 0; i < 6; i += 1) {
    await page.evaluate((y) => scrollTo(0, y), from + (to - from) * i / 5);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(out,
      `${id}-${dir3}-${lang}-${w}-f${i}.jpg`), type: 'jpeg', quality: 60 });
  }
}

const report = [];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const asked = { look, ids: ids.filter((i) => i !== 'footer'), direction: dir3,
  harden: true, system: { footer: 'index' }, pages: true,
  ...JSON.parse(flag('--extra') ?? '{}') };
let built = await buildBlocks(dir, asked);
// --photos: a filed picture for every tile, from the repository's own
// product posters, to judge the layouts as they look with pictures
const POSTERS = ['bottle', 'phone', 'lantern'].map((n) => new URL(
  `../../packages/site-workspace/starters/blender-products-starter/public/`
  + `posters/${n}.jpg`, import.meta.url).pathname);
if (built.ok && args.includes('--photos')) {
  const tiles = Object.fromEntries(built.shots.map((s, i) => [s.id,
    POSTERS[i % POSTERS.length]]));
  fs.rmSync(built.out, { recursive: true, force: true });
  built = await buildBlocks(dir, { ...asked, tiles });
}
if (!built.ok) throw new Error(JSON.stringify(built.faults));
const server = await serve(built.out);
const browser = await launchQa();
for (const lang of (flag('--langs') ?? 'en,ar').split(',')) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w,
      height: w < 600 ? 780 : 900 },
      reducedMotion: frames ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage();
    await page.addInitScript(WATCH);
    await page.goto(`${server.origin}/${lang}/index.html`,
      { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // a picture is fetched when scrolled near: fetch them all first
    await page.evaluate(() => Promise.all([...document.images].map((i) => {
      i.loading = 'eager';
      return i.decode().catch(() => {});
    })));
    await page.waitForTimeout(500);
    const facts = await page.evaluate(() => ({ lcp: Math.round(window.__l),
      cls: Math.round(window.__c * 1000) / 1000,
      over: document.documentElement.scrollWidth - innerWidth }));
    report.push({ lang, width: w, ...facts });
    for (const id of ids) {
      const el = await page.$(id === 'footer' ? '.bk-foot' : `.blk-${id}`);
      if (el && frames && id !== "footer") await framesOf(page, id, lang, w);
      else if (el) await el.screenshot({ path: path.join(out,
        `${id}-${dir3}-${lang}-${w}.jpg`), type: 'jpeg', quality: 72 });
    }
    await ctx.close();
  }
}
await browser.close();
await server.close();
fs.rmSync(dir, { recursive: true, force: true });
console.log(JSON.stringify(report));
