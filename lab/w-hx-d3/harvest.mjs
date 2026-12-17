#!/usr/bin/env node
// Harvest HorizonX editor and tool pages (public, no sign-in).
//   node harvest.mjs <urls.txt> [--conc 3] [--from n] [--to n]
// Writes raw/<family>__<slug>.json and shots/<family>/<slug>/*.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { extractPage } from './extract.mjs';
import { probeStage, exportProbe } from './probe.mjs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')(
  'playwright');
const args = process.argv.slice(2);
const SELF = path.dirname(fileURLToPath(import.meta.url));
const flag = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
// --out <dir>: where raw/ and shots/ go (default: next to this file).
const HERE = flag('--out') ? path.resolve(flag('--out')) : SELF;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const opt = (k, d) => (args.includes(k) ? +args[args.indexOf(k) + 1] : d);

export const keyOf = (url) => {
  const p = new URL(url).pathname.split('/').filter(Boolean);
  return { family: p[0] || 'home', slug: p.slice(1).join('-') || 'index' };
};

async function load(page, url) {
  for (const wait of [0, 20000, 60000]) {
    await sleep(wait);
    const r = await page.goto(url, { waitUntil: 'domcontentloaded',
      timeout: 60000 }).catch((e) => ({ err: e.message }));
    if (r?.err) continue;
    if (r.status() !== 429 && r.status() < 500) return r.status();
  }
  return 429;
}

async function desktop(browser, url, dir) {
  const ctx = await browser.newContext({ viewport: { width: 1100,
    height: 700 }, recordVideo: { dir, size: { width: 640, height: 400 } } });
  const page = await ctx.newPage();
  const status = await load(page, url);
  if (status !== 200) { await ctx.close(); return { status }; }
  await page.waitForTimeout(3500);
  await page.getByRole('button', { name: 'Reject' }).first().click({
    timeout: 1500 }).catch(() => {});
  const data = await page.evaluate(extractPage);
  await page.screenshot({ path: path.join(dir, 'desktop.png') });
  const probe = await probeStage(page).catch((e) => ({ err: e.message }));
  const exp = await exportProbe(page).catch((e) => ({ err: e.message }));
  const video = page.video();
  await ctx.close();
  const webm = await video.path();
  fs.renameSync(webm, path.join(dir, 'motion.webm'));
  return { status, data, probe, exp };
}

async function phone(browser, url, dir) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const status = await load(page, url);
  if (status === 200) {
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(dir, 'phone.png') });
  }
  await ctx.close();
  return status;
}

async function one(browser, url) {
  const { family, slug } = keyOf(url);
  const dir = path.join(HERE, 'shots', family, slug);
  fs.mkdirSync(dir, { recursive: true });
  const d = await desktop(browser, url, dir);
  const phoneStatus = d.status === 200 ? await phone(browser, url, dir) : 0;
  const row = { url, family, slug, ...d, phoneStatus,
    seenAt: new Date().toISOString() };
  fs.mkdirSync(path.join(HERE, 'raw'), { recursive: true });
  fs.writeFileSync(path.join(HERE, 'raw', `${family}__${slug}.json`),
    JSON.stringify(row, null, 1));
  return row;
}

async function main() {
  const urls = fs.readFileSync(args[0], 'utf8').split('\n').filter(Boolean)
    .slice(opt('--from', 0), opt('--to', 1e9))
    .filter((_, i) => !flag('--mod') || i % +flag('--mod').split('/')[0]
      === +flag('--mod').split('/')[1]);
  const todo = urls.filter((u) => {
    const k = keyOf(u);
    return !fs.existsSync(path.join(HERE, 'raw',
      `${k.family}__${k.slug}.json`));
  });
  const browser = await chromium.launch();
  let n = 0;
  const worker = async () => {
    while (todo.length) {
      const u = todo.shift();
      const r = await one(browser, u).catch((e) => ({ status: 0,
        why: e.message }));
      console.log(`${++n} ${r.status} ${u} ${r.why || ''}`);
      await sleep(1500 + Math.random() * 1500);
    }
  };
  await Promise.all(Array.from({ length: opt('--conc', 3) }, worker));
  await browser.close();
}
if (import.meta.url === `file://${process.argv[1]}`) await main();
