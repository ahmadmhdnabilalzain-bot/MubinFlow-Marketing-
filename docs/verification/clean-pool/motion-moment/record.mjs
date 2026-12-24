// Records the page at 1440 and 390, moving and reduced, and takes the
// stills of each state. node record.mjs  -> out/
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const here = import.meta.dirname;
const out = path.join(here, 'out');
await mkdir(out, { recursive: true });
const req = createRequire(path.join(here,
  '../../../../packages/site-runtime/node_modules/x.js'));
const { chromium } = req('playwright-core');
const server = createServer(async (rq, rs) => {
  const file = path.join(here, new URL(rq.url, 'http://x').pathname);
  const type = { '.js': 'text/javascript', '.css': 'text/css',
    '.webp': 'image/webp', '.woff2': 'font/woff2' }[path.extname(file)];
  try {
    const body = await readFile(file);
    rs.writeHead(200, { 'content-type': type ?? 'text/html' }).end(body);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    rs.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, ok));
const browser = await chromium.launch();
const facts = {};
for (const [w, h, calm] of [[1440, 900], [390, 844], [1440, 900, true],
  [390, 844, true]]) {
  const tag = `${w}${calm ? '-calm' : ''}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    recordVideo: { dir: out, size: { width: w, height: h } },
    reducedMotion: calm ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  if (w < 500) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.addInitScript(() => {
    window.gaps = [];
    let last = performance.now();
    requestAnimationFrame(function f(t) {
      window.gaps.push(t - last);
      last = t;
      requestAnimationFrame(f);
    });
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${server.address().port}/index.html`);
  await page.waitForTimeout(1200);
  const shot = (n) => page.screenshot({
    path: path.join(out, `${tag}-${n}.png`) });
  await shot('0');
  const end = await page.evaluate(
    () => document.body.scrollHeight - innerHeight);
  for (let i = 1; i <= 60; i += 1) {
    await page.evaluate((y) => scrollTo(0, y), (end * i) / 60);
    await page.waitForTimeout(90);
    if (i === 15) await shot('1');
    if (i === 30) await shot('2');
    if (i === 60) await shot('3');
  }
  await page.locator('.buy').nth(2).click();
  await page.waitForTimeout(700);
  await shot('4');
  const basket = await page.textContent('#basket');
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth);
  for (let i = 30; i >= 0; i -= 2) {
    await page.evaluate((y) => scrollTo(0, y), (end * i) / 60);
    await page.waitForTimeout(90);
  }
  const g = (await page.evaluate(() => window.gaps)).slice(2)
    .sort((a, b) => a - b);
  const frames = { median: Math.round(g[g.length >> 1]),
    p95: Math.round(g[Math.floor(g.length * 0.95)]),
    over33: g.filter((x) => x > 34).length, of: g.length };
  const video = page.video();
  await ctx.close();
  await rename(await video.path(), path.join(out, `${tag}.webm`));
  facts[tag] = { basket, sideways, errors, frames };
  console.log(tag, JSON.stringify(facts[tag]));
}
await browser.close();
server.close();
await writeFile(path.join(out, 'facts.json'),
  `${JSON.stringify(facts, null, 1)}\n`);
