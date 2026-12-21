// Free local proof of unit parity-fx-block (T16): the fx-piece block,
// built through the order's own assemble(), opened in headless Chromium
// (software GL) for each allowed name at 390 and 1440 px. Per name: how
// many of 1152 sampled pixels of the mount differ from the still (the
// reduced-motion page, flat ground and words), and how many differ between two
// live frames. The mount is 300 px high. Numbers only; nothing is judged.
//   node --import tsx tools/live/parity-fx-block.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, COLOURS, imgs, serve } from './parity-fx/kit.mjs';

const NAMES = ['tunnel', 'helix', 'tilt', 'blob', 'glass', 'sculpt', 'star',
  'beams'];
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const browser = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// A WebGL canvas reads back empty once drawn, so the pixels are the
// page's own: a screenshot of the mount, decoded in a scratch page.
const dec = await (await browser.newContext()).newPage();
async function grab(pg) {
  const png = await pg.locator('[data-mf-block]').screenshot();
  return dec.evaluate(async (b64) => {
    const im = new Image(); im.src = `data:image/png;base64,${b64}`;
    await im.decode();
    const t = document.createElement('canvas'); t.width = 48; t.height = 24;
    const x = t.getContext('2d'); x.drawImage(im, 0, 0, 48, 24);
    return Array.from(x.getImageData(0, 0, 48, 24).data);
  }, png.toString('base64'));
}
const between = (a, b) => { let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1])
      + Math.abs(a[i + 2] - b[i + 2]) > 6) n++;
  } return n; };
for (const name of NAMES) {
  const b = await build({ name, colours: COLOURS }, imgs() + '<p>Thursday '
    + 'roast</p>', 300);
  console.log(`assembled ${name}: ok=${b.r.ok} declared=${b.r.declared} `
    + `runtime gzip=${b.r.runtime?.gzip}`);
  if (!b.r.ok) { console.log(JSON.stringify(b.r.faults)); process.exit(1); }
  const srv = await serve(b.dir, b.r.html);
  const url = `http://127.0.0.1:${srv.address().port}/`;
  for (const w of [390, 1440]) {
    const live = await browser.newContext({ viewport: { width: w,
      height: 800 } });
    const pg = await live.newPage(); const errs = [];
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('pageerror', (e) => errs.push(String(e)));
    // the software renderer is slower than a phone's GPU: the frame
    // clock the page reads is fixed at 16 ms so its budget (proven in
    // tools/web-fx-piece.test.mjs) does not give the piece up here
    await pg.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window); let t = 0;
      window.requestAnimationFrame = (cb) => raf(() => cb(t += 16));
    });
    await pg.goto(url);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    await pg.waitForTimeout(250);
    await pg.mouse.move(w * 0.3, 120);
    const f1 = await grab(pg);
    await pg.mouse.move(w * 0.7, 160); await pg.waitForTimeout(350);
    const f2 = await grab(pg);
    const st = await pg.evaluate(() => { const h = document.querySelector(
      '[data-mf-block]'); return `${h.getAttribute('data-mf-state')} ${
      h.querySelectorAll('canvas').length}`; });
    await live.close();
    const still = await browser.newContext({ viewport: { width: w,
      height: 800 }, reducedMotion: 'reduce' });
    const sp = await still.newPage();
    await sp.goto(url); await sp.waitForFunction('window.__mf.done');
    const sfr = await grab(sp);
    const sf = await sp.evaluate(() => ({
      canvases: document.querySelectorAll('[data-mf-block] canvas').length,
      bg: getComputedStyle(document.querySelector('[data-mf-block]'))
        .backgroundColor }));
    await still.close();
    console.log(`${w}px ${name}: ${JSON.stringify({ sampled: 1152,
      differsFromStill: between(f2, sfr),
      liveFramesDiffer: between(f1, f2),
      state: st, consoleErrors: errs.length, errors: errs,
      reduced: sf })}`);
  }
  srv.close();
}
await browser.close();
