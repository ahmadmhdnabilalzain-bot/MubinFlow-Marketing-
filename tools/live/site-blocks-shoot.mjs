// Pictures the section blocks as an order builds them, both languages,
// phone and desktop, into lab/w-blocks/. Also reads paint time, layout
// shift and sideways scroll. No model is called.
//   node tools/live/site-blocks-shoot.mjs [id,id] [--look night]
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
async function framesOf(page, id, lang, w) {
  const at = await page.$eval(`.blk-${id}`, (e) => [e.getBoundingClientRect()
    .top + scrollY, e.offsetHeight]);
  for (const [i, f] of [0.12, 0.45, 0.78].entries()) {
    await page.evaluate((y) => scrollTo(0, y), at[0] + at[1] * f - 300);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(out,
      `${id}-${dir3}-${lang}-${w}-frame${i + 1}.jpg`), type: 'jpeg',
    quality: 70 });
  }
}

const report = [];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const built = await buildBlocks(dir, { look,
  ids: ids.filter((i) => i !== 'footer'), direction: dir3, harden: true,
  formSize: { w: 720, h: 540 }, system: { footer: 'index' }, pages: true,
  ...JSON.parse(flag('--extra') ?? '{}') });
if (!built.ok) throw new Error(JSON.stringify(built.faults));
const server = await serve(built.out);
const browser = await launchQa();
for (const lang of ['en', 'ar']) {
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
      if (el && frames) await framesOf(page, id, lang, w);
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
