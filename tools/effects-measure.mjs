// Phone frame rate and weight of each live effect (LEDGER 4ng):
// the measure page of the effect (no frame budget, so the raw rate
// shows) in a 390x844 phone viewport at pixel ratio 3 (the effect draws
// at most 1.5), software WebGL, a few seconds each. The rate here is a
// floor for a phone's graphics chip, not a phone's own rate; the weight
// is exact. Writes lab/w-effects-beat/measures.json.
//   node --import tsx tools/effects-measure.mjs [--seconds 6]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const OUT = path.join(root, 'lab/w-effects-beat/measures.json');
const DEMO = path.join(root, 'packages/site-shaders/demo');

/** Frames drawn in `seconds` on the phone viewport. */
async function fps(browser, url, seconds) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  try {
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const n0 = await page.evaluate(() => document.querySelector('.mf-fx')
      .__frames ?? 0);
    await page.waitForTimeout(seconds * 1000);
    const r = await page.evaluate(() => {
      const e = document.querySelector('.mf-fx');
      const c = e.querySelector('canvas');
      return { frames: e.__frames ?? 0, fx: e.getAttribute('data-fx'),
        w: c?.width ?? 0, h: c?.height ?? 0 };
    });
    return { fps: Math.round((r.frames - n0) / seconds * 10) / 10,
      live: r.fx === 'live', canvas: `${r.w}x${r.h}` };
  } finally { await ctx.close(); }
}

const kb = (n) => Math.round(n / 102.4) / 10;

async function main(argv) {
  const at = argv.indexOf('--seconds');
  const seconds = at >= 0 ? Number(argv[at + 1]) : 6;
  const m = await import('../packages/site-shaders/src/index.ts');
  const { launch } = await import('./lib/effects-shoot.mjs');
  const browser = await launch();
  const rows = [];
  try {
    for (const s of m.MARKETING_DEMOS) {
      const html = fs.readFileSync(path.join(DEMO, `${s.name}.html`));
      const still = fs.statSync(path.join(DEMO, 'stills',
        `${s.name}.jpg`)).size;
      const atlas = s.atlas || s.env ? fs.statSync(path.join(DEMO,
        m.marketingAtlasFile(s))).size : 0;
      const snippet = m.marketingExportEffect(s.name, s.hexes).bytes;
      const r = await fps(browser, pathToFileURL(path.join(DEMO,
        `${s.name}.measure.html`)).href, seconds);
      rows.push({ effect: s.name, ...r, snippetKb: kb(snippet),
        pageGzipKb: kb(zlib.gzipSync(html).length), stillKb: kb(still),
        atlasKb: kb(atlas),
        firstLoadKb: kb(zlib.gzipSync(html).length + still + atlas) });
      console.log(JSON.stringify(rows.at(-1)));
    }
  } finally { await browser.close(); }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `${JSON.stringify({ measuredAt:
    new Date().toISOString(), viewport: '390x844 at pixel ratio 3, drawn '
    + 'at most 1.5', renderer: 'software WebGL (SwiftShader) in a '
    + 'container: a floor for a phone chip, not a phone rate',
  seconds, rows }, null, 1)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
