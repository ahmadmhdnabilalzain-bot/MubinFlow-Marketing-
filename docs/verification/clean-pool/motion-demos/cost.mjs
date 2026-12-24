// Frame times of every demo at 390 wide with the processor slowed 4x,
// and the gzipped weight of each bundle. node cost.mjs (after build.mjs)
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ACTS } from './acts.mjs';

const here = import.meta.dirname;
const req = createRequire(path.join(here,
  '../../../../packages/site-runtime/node_modules/x.js'));
const { chromium } = req('playwright-core');
const server = createServer(async (rq, rs) => {
  const file = path.join(here, new URL(rq.url, 'http://x').pathname);
  const type = { '.js': 'text/javascript', '.css': 'text/css',
    '.jpg': 'image/jpeg',
    '.webm': 'video/webm' }[path.extname(file)] ?? 'text/html';
  try {
    const body = await readFile(file);
    rs.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(body);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    rs.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, ok));
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const out = { frames: {}, gzipBytes: {} };
for (const name of Object.keys(ACTS)) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.gaps = [];
    let last = performance.now();
    requestAnimationFrame(function f(t) {
      window.gaps.push(t - last);
      last = t;
      requestAnimationFrame(f);
    });
  });
  await page.goto(`http://localhost:${server.address().port}/${name}.html`);
  await ACTS[name](page, { w: 390, h: 844 });
  const g = (await page.evaluate(() => window.gaps)).slice(2)
    .sort((a, b) => a - b);
  out.frames[name] = { median: Math.round(g[g.length >> 1]),
    p95: Math.round(g[Math.floor(g.length * 0.95)]),
    over33: g.filter((x) => x > 34).length, of: g.length };
  console.log(name, JSON.stringify(out.frames[name]));
  await page.close();
}
for (const n of ['motion', 'react', 'three']) {
  out.gzipBytes[n] = gzipSync(readFileSync(path.join(here, 'out',
    `${n}.js`)), { level: 9 }).length;
}
await browser.close();
server.close();
await writeFile(path.join(here, 'out', 'cost.json'),
  JSON.stringify(out, null, 1));
