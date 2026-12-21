// Free proof for lanyard (CP10) and path-scrub (CP03): one assembled
// order page (the real assembler, no model call, no spend) opened in
// headless Chromium at 1440 and 375 wide, left to right and right to
// left, with and without reduced motion. Frames and numbers only; no
// look is judged here (4tr). Run:
//   node --import tsx tools/live/web-gap-ban-fit-b/proof.mjs [out-dir]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { findChromium } from '../../../packages/site-look/src/chromium.ts';
import { mountOf } from '../web-capc-wire/mounts.mjs';
import { serve } from './serve.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/gap-ban-fit-b');
fs.mkdirSync(out, { recursive: true });
const site = path.join(out, '.site');
fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(site, { recursive: true });
const page = (dir) => `<!doctype html>\n<html lang="${dir === 'rtl' ? 'ar'
  : 'en'}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" `
  + 'content="width=device-width,initial-scale=1"><title>Al Ward Events'
  + '</title></head><body style="margin:0;font:18px/1.5 system-ui">'
  + `<h1>Al Ward Events</h1>${mountOf('lanyard')}${mountOf('path-scrub')}`
  + '<p style="height:40vh">End of the page.</p></body></html>';
const log = [];
const say = (s) => { log.push(s); process.stdout.write(`${s}\n`); };

const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const browser = await chromium.launch({ executablePath:
  await findChromium() });
const numbers = [];
for (const dir of ['ltr', 'rtl']) {
  const d = path.join(site, dir);
  const r = await assemble(page(dir), { dir: d, files: [] });
  if (!r.ok) throw new Error(r.faults.join(' | '));
  fs.writeFileSync(path.join(d, 'index.html'), r.html);
  say(`${dir}: runtime ${r.runtime.gzip} gzip bytes (cap 450000)`);
  const srv = await serve(d);
  const base = `http://127.0.0.1:${srv.address().port}/`;
  for (const w of [1440, 375]) {
    for (const reduced of [false, true]) {
      const tag = `${w}-${dir}${reduced ? '-reduced' : ''}`;
      const ctx = await browser.newContext({ viewport: { width: w,
        height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const pg = await ctx.newPage(), errs = [];
      pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      pg.on('pageerror', (e) => errs.push(String(e)));
      await pg.goto(base, { waitUntil: 'load' });
      await pg.waitForFunction(() => [...document.querySelectorAll(
        '[data-mf-block]')].every((e) => e.dataset.mfState), null,
      { timeout: 20000 });
      await pg.waitForTimeout(800);
      const row = { tag, errs, states: await pg.evaluate(() => [...document
        .querySelectorAll('[data-mf-block]')].map((e) => `${e.dataset
        .mfBlock}:${e.dataset.mfState}`)) };
      await pg.screenshot({ path: path.join(out, `${tag}-lanyard.png`) });
      if (!reduced && dir === 'ltr') row.lanyard = await swing(pg, tag);
      row.beam = await scrub(pg, out, tag);
      numbers.push(row);
      say(`${tag}: ${JSON.stringify(row)}`);
      await ctx.close();
    }
  }
  srv.close();
}
await browser.close();
fs.rmSync(site, { recursive: true, force: true });
fs.writeFileSync(path.join(out, 'numbers.json'),
  `${JSON.stringify(numbers, null, 1)}\n`);
fs.writeFileSync(path.join(out, 'run.log'), `${log.join('\n')}\n`);

/** Grab the badge, drag it, throw it, and watch it come to rest. */
async function swing(pg, tag) {
  const b = pg.locator('[data-mf-block="lanyard"] [role="button"]');
  const at = async () => (await b.boundingBox());
  const rest = await at();
  const cx = rest.x + rest.width / 2, cy = rest.y + rest.height / 2;
  await pg.mouse.move(cx, cy);
  await pg.mouse.down();
  await pg.mouse.move(cx + 160, cy - 40, { steps: 8 });
  const dragged = await at();
  await pg.screenshot({ path: path.join(out, `${tag}-lanyard-dragged.png`) });
  await pg.mouse.move(cx + 260, cy - 20, { steps: 3 });
  await pg.mouse.up();
  await pg.waitForTimeout(250);
  const thrown = await at();
  await pg.screenshot({ path: path.join(out, `${tag}-lanyard-thrown.png`) });
  let still = 0, last = thrown, t = 0;
  for (; t < 9000 && still < 600; t += 100) {
    await pg.waitForTimeout(100);
    const now = await at();
    still = Math.hypot(now.x - last.x, now.y - last.y) < 0.5 ? still + 100
      : 0;
    last = now;
  }
  return { restX: rest.x, draggedDx: dragged.x - rest.x,
    thrownDx: thrown.x - rest.x, settledAfterMs: t - 600,
    endDx: last.x - rest.x };
}

/** Scroll the beam's mount in five steps; read how much is drawn. */
async function scrub(pg, dirOut, tag) {
  const sel = '[data-mf-block="path-scrub"]';
  const rows = [];
  for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    await pg.evaluate(([s, k]) => {
      const e = document.querySelector(s), r = e.getBoundingClientRect();
      const top = r.top + scrollY, v = innerHeight;
      scrollTo(0, top - v + (v + r.height) * k);
    }, [sel, f]);
    await pg.waitForTimeout(400);
    rows.push(await pg.evaluate((s) => {
      const p = document.querySelector(`${s} path`);
      const len = p.getTotalLength();
      const off = parseFloat(getComputedStyle(p).strokeDashoffset) || 0;
      return { drawn: +(1 - off / len).toFixed(3),
        x0: +p.getPointAtLength(0).x.toFixed(1) };
    }, sel));
    if (f === 0.5) {
      await pg.screenshot({ path: path.join(dirOut, `${tag}-beam.png`) });
    }
  }
  return rows;
}
