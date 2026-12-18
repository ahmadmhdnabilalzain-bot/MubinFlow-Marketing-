#!/usr/bin/env node
// Retakes HorizonX tool pages in GPU mode (software WebGL, wait for
// the canvas to draw; packages/web-capture/src/gpu.ts) and writes the
// new desktop.png, phone.png and motion.webm to --out. Same shapes as
// the first capture: desktop at the size of the held picture, phone
// 390x844 (2x if the held one is). Nothing is clicked but the cookie
// notice's "Reject"; a wall or bot check is recorded, never passed.
//   node recapture.mjs <jobs.json> --out dir [--conc 2] [--from n]
// jobs.json: [{url, key, desktop:[w,h], phone:scale}]; writes
// <out>/<key>/{desktop.png,phone.png,motion.webm} and <out>/log.jsonl.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')(
  'playwright');
const { register } = await import('tsx/esm/api');
register();
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const gpu = await import(pathToFileURL(path.join(ROOT,
  'packages/web-capture/src/gpu.ts')).href);

const args = process.argv.slice(2);
const flag = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WALL = /just a moment|attention required|verify you are human|access denied|are you a robot/i;

async function open(page, url) {
  for (const wait of [0, 30000]) {
    await sleep(wait);
    const r = await page.goto(url, { waitUntil: 'domcontentloaded',
      timeout: 60000 }).catch((e) => ({ err: e.message }));
    if (r?.err) return { status: 0, why: r.err.split('\n')[0] };
    if (r.status() !== 429) return { status: r.status() };
  }
  return { status: 429 };
}

async function shoot(browser, job, dir, kind) {
  const [w, h] = kind === 'desktop' ? job.desktop : [390, 844];
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    ...(kind === 'desktop' ? { recordVideo: { dir,
      size: { width: 640, height: 400 } } }
      : { deviceScaleFactor: job.phone, isMobile: true, hasTouch: true }) });
  const page = await ctx.newPage();
  const o = await open(page, job.url);
  let out = { status: o.status, why: o.why };
  if (o.status === 200) {
    await page.waitForTimeout(kind === 'desktop' ? 3500 : 3000);
    if (kind === 'desktop') {
      await page.getByRole('button', { name: 'Reject' }).first().click(
        { timeout: 1500 }).catch(() => {});
    }
    const title = await page.title().catch(() => '');
    if (WALL.test(title)) out = { status: 'wall', why: title };
    else {
      out.canvas = await gpu.waitCanvasDrawn(page);
      await page.screenshot({ path: path.join(dir, `${kind}.png`) });
    }
  }
  const video = kind === 'desktop' ? page.video() : null;
  await ctx.close();
  if (video) {
    const f = await video.path();
    if (out.canvas) fs.renameSync(f, path.join(dir, 'motion.webm'));
    else fs.rmSync(f, { force: true });
  }
  return out;
}

async function main() {
  const jobs = JSON.parse(fs.readFileSync(args[0], 'utf8'))
    .slice(+flag('--from', 0), +flag('--to', 1e9));
  const out = path.resolve(flag('--out', 'new'));
  fs.mkdirSync(out, { recursive: true });
  const log = path.join(out, 'log.jsonl');
  const done = new Set(fs.existsSync(log) ? fs.readFileSync(log, 'utf8')
    .split('\n').filter(Boolean).map((l) => JSON.parse(l).key) : []);
  const todo = jobs.filter((j) => !done.has(j.key));
  const browser = await chromium.launch({ args: gpu.GPU_ARGS });
  const worker = async () => {
    while (todo.length) {
      const job = todo.shift();
      const dir = path.join(out, job.key);
      fs.mkdirSync(dir, { recursive: true });
      const t0 = Date.now();
      const row = { key: job.key, url: job.url };
      try {
        row.desktop = await shoot(browser, job, dir, 'desktop');
        if (row.desktop.status === 200) {
          row.phone = await shoot(browser, job, dir, 'phone');
        }
      } catch (e) { row.error = String(e.message).split('\n')[0]; }
      row.seconds = Math.round((Date.now() - t0) / 1000);
      row.at = new Date().toISOString();
      fs.appendFileSync(log, `${JSON.stringify(row)}\n`);
      console.log(`${row.key} ${row.desktop?.status} `
        + `${JSON.stringify(row.desktop?.canvas ?? {})} ${row.seconds}s`);
      await sleep(1500 + Math.random() * 1500);
    }
  };
  await Promise.all(Array.from({ length: +flag('--conc', 2) }, worker));
  await browser.close();
}
await main();
