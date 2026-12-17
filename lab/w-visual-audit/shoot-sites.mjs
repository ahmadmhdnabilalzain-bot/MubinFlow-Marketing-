// Pictures of the sample sites the packages build (proof-cafe,
// proof-clinic, proof-law, proof-gpu, proof-scroll), phone and
// desktop. Build each first: `npx tsx scripts/build.ts` in the package.
// Usage: node lab/w-visual-audit/shoot-sites.mjs <out-dir>
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { squeeze } from './shot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const P = 'packages/';
const SITES = [
  ['cafe', P + 'proof-cafe/dist', ['/', '/menu.html', '/visit.html',
    '/ar/index.html']],
  ['clinic', P + 'proof-clinic/dist', ['/', '/services/', '/book/',
    '/ar/']],
  ['law', P + 'proof-law/dist/site', ['/', '/expertise.html']],
  ['gpu', P + 'proof-gpu/dist', ['/']],
  ['scroll', P + 'proof-scroll/dist', ['/']],
];
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 } };
const b = await chromium.launch({ args: ['--use-gl=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let port = 4600;
for (const [name, dir, paths] of SITES) {
  const srv = spawn('python3', ['-m', 'http.server', String(++port),
    '-d', dir], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1200));
  for (const path of paths) {
    for (const [dev, vp] of Object.entries(SIZES)) {
      const ctx = await b.newContext({ viewport: vp,
        deviceScaleFactor: dev === 'phone' ? 2 : 1 });
      const p = await ctx.newPage();
      p.setDefaultTimeout(60000);
      try {
        await p.goto(`http://localhost:${port}${path}`,
          { waitUntil: 'load' });
        await p.waitForTimeout(3500);
        // Sites with scroll motion and reveals: a full-page capture shows
        // unrevealed blank bands, so take what a visitor sees at four
        // scroll stops and stack them.
        const slug = path.replace(/\W+/g, '-').replace(/^-|-$/g, '')
          || 'home';
        const stops = [];
        for (let i = 0; i < 4; i++) {
          await p.evaluate((y) => scrollTo(0, y), i * vp.height * 0.9);
          await p.waitForTimeout(1500);
          const f = `${out}/stop-${name}-${slug}-${dev}-${i}.png`;
          await p.screenshot({ path: f });
          stops.push(f);
        }
        const dest = `${out}/site-${name}-${slug}-${dev}.jpg`;
        execFileSync('convert', [...stops, '-append', '-quality', '82',
          dest]);
        squeeze(dest);
        for (const f of stops) rmSync(f);
        console.log('ok', name, path, dev);
      } catch (e) { console.log('FAIL', name, path, dev, e.message); }
      await ctx.close();
    }
  }
  srv.kill();
}
await b.close();
