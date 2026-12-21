// Renders the globe in Chromium at 1440 and 375 wide, and with
// reduced motion, and writes frames next to this file:
//   node lab/cap-map/web-c/globe/proof.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// esbuild and playwright-core belong to the site-runtime package.
const need = createRequire(join(here, '../../../../packages/site-runtime/'
  + 'package.json'));
const { build } = need('esbuild');
const { chromium } = need('playwright-core');
const frames = join(here, 'frames');
mkdirSync(frames, { recursive: true });
// The bundle goes to .cache (not kept); only frames and the log are.
const cache = join(here, '.cache');
mkdirSync(cache, { recursive: true });
await build({ entryPoints: [join(here, 'entry.ts')], bundle: true,
  outfile: join(cache, 'globe.js'), format: 'esm', target: 'es2022',
  minify: true, logLevel: 'error' });

const server = createServer((req, res) => {
  const js = req.url?.startsWith('/globe.js');
  res.setHeader('content-type', js ? 'text/javascript' : 'text/html');
  res.end(readFileSync(js ? join(cache, 'globe.js')
    : join(here, 'index.html')));
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/`;

const exe = process.env.CHROMIUM ?? '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox'] });
const log = [];
const note = (s) => { log.push(s); console.log(s); };

async function shot(name, query, size, reduced, waits) {
  const ctx = await browser.newContext({ viewport: size,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${base}?${query}`);
  let t = 0;
  for (const w of waits) {
    await page.waitForTimeout(w - t); t = w;
    const info = await page.evaluate(() => {
      const el = document.getElementById('globe');
      return { form: el.dataset.form, frames: el.dataset.frames ?? '0',
        pins: el.querySelectorAll('.pin').length,
        arcs: el.querySelectorAll('.arc').length,
        canvas: !!el.querySelector('canvas'),
        label: el.getAttribute('aria-label') };
    });
    const file = `${name}-${w}ms.png`;
    await page.locator('#globe').screenshot({ path: join(frames, file) });
    note(`${file} ${size.width}x${size.height} ${JSON.stringify(info)} `
      + `errors=${errors.length}`);
  }
  await ctx.close();
  return errors;
}

const wide = { width: 1440, height: 900 };
const phone = { width: 375, height: 667 };
const all = [];
for (const [tag, size] of [['1440', wide], ['375', phone]]) {
  all.push(...await shot(`globe-five-${tag}`, 'scene=five', size, false,
    [250, 1200, 3500]));
  all.push(...await shot(`globe-far-${tag}`, 'scene=far', size, false,
    [1500]));
  all.push(...await shot(`globe-ar-${tag}`, 'scene=default&lang=ar', size,
    false, [3500]));
  all.push(...await shot(`still-five-${tag}`, 'scene=five', size, true,
    [300]));
  all.push(...await shot(`still-ar-${tag}`, 'scene=default&lang=ar', size,
    true, [300]));
}
await browser.close();
server.close();
note(`page errors: ${all.length}`);
writeFileSync(join(here, 'run.log'), log.join('\n') + '\n');
process.exit(all.length ? 1 : 0);
