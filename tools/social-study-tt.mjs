#!/usr/bin/env node
// Depth probe for public TikTok profiles, logged out (LEDGER 4um):
// does the grid load, which JSON the page itself fetches, can a video
// page and its file be read. No login, no interaction beyond scroll.
//   node tools/social-study-tt.mjs <handle> <label> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export function videoIds(hrefs) {
  return [...new Set(hrefs.map((h) => /\/video\/(\d+)/.exec(h)?.[1])
    .filter(Boolean))];
}

export async function main(argv) {
  const [handle, label, out] = argv;
  if (!out) return 2;
  fs.mkdirSync(out, { recursive: true });
  const b = await require('playwright').chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const api = [];
  const media = [];
  p.on('response', (r) => {
    const u = r.url();
    if (/item_list|post\/item|api\/(post|user)/.test(u)) {
      api.push({ status: r.status(), url: u.slice(0, 80) });
    }
    if (/video\/tos|\.mp4|mime_type=video/.test(u)) {
      media.push({ status: r.status(), url: u.slice(0, 80) });
    }
  });
  await p.goto(`https://www.tiktok.com/@${handle}`, { timeout: 40000,
    waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(7000);
  const rows = [];
  for (let i = 0; i < 4; i++) {
    const hs = await p.evaluate(() => [...document.querySelectorAll('a')]
      .map((a) => a.getAttribute('href') || ''));
    rows.push({ scroll: i, videos: videoIds(hs).length,
      url: p.url().slice(0, 60) });
    await p.mouse.wheel(0, 1500);
    await p.waitForTimeout(2500);
  }
  await p.screenshot({ path: path.join(out, `${label}-tt-grid.png`) });
  const hs = await p.evaluate(() => [...document.querySelectorAll('a')]
    .map((a) => a.href));
  const ids = videoIds(hs);
  const body = (await p.evaluate(() => document.body.innerText))
    .slice(0, 300);
  let video = null;
  if (ids[0]) {
    const v = await ctx.newPage();
    v.on('response', (r) => {
      if (/video\/tos|\.mp4|mime_type=video/.test(r.url())) {
        media.push({ status: r.status(), url: r.url().slice(0, 80) });
      }
    });
    await v.goto(`https://www.tiktok.com/@${handle}/video/${ids[0]}`,
      { timeout: 40000, waitUntil: 'domcontentloaded' });
    await v.waitForTimeout(6000);
    video = { final: v.url().slice(0, 80), text: (await v.evaluate(() =>
      document.body.innerText)).slice(0, 400) };
    await v.screenshot({ path: path.join(out, `${label}-tt-video.png`) });
  }
  const res = { label, rows, ids: ids.length, api, media: media.slice(0, 6),
    video, body };
  fs.writeFileSync(path.join(out, `${label}-tt.json`),
    JSON.stringify(res, null, 1));
  console.log(label, 'tt videos', JSON.stringify(rows.map((r) => r.videos)),
    'api', api.length, 'media', media.length);
  await b.close();
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  process.exitCode = await main(process.argv.slice(2));
}
