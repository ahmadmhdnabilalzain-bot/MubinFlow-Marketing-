#!/usr/bin/env node
// Depth probe for public Instagram profiles, logged out (LEDGER 4um):
// how many grid posts load, do post and reel pages open, what each
// public page gives (caption, counts, media files), where the wall is.
//   node tools/social-study-ig.mjs <handle> <label> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WALL = /accounts\/login|\/login/i;

export async function gridProbe(page, scrolls = 8) {
  const seen = new Set();
  const rows = [];
  for (let i = 0; i <= scrolls; i++) {
    const hs = await page.evaluate(() => [...document.querySelectorAll(
      'a[href*="/p/"],a[href*="/reel/"]')].map((a) => a.getAttribute('href')));
    hs.forEach((h) => seen.add(h));
    rows.push({ scroll: i, posts: seen.size, url: page.url().slice(0, 60) });
    await page.mouse.wheel(0, 1400);
    await page.waitForTimeout(1500);
    if (WALL.test(page.url())) break;
  }
  return { rows, links: [...seen] };
}

export async function postProbe(ctx, href, dir, name) {
  const p = await ctx.newPage();
  const net = [];
  p.on('response', (r) => {
    if (/\.(mp4)|video/.test(r.url()) && r.status() < 400) {
      net.push(r.url().slice(0, 100));
    }
  });
  await p.goto(`https://www.instagram.com${href}`, { timeout: 40000,
    waitUntil: 'domcontentloaded' }).catch(() => {});
  await p.waitForTimeout(4000);
  const info = await p.evaluate(() => ({
    title: document.title.slice(0, 160),
    text: document.body.innerText.slice(0, 500),
    meta: document.querySelector('meta[property="og:description"]')
      ?.content?.slice(0, 300) ?? null,
    ogVideo: document.querySelector('meta[property="og:video"]')
      ?.content?.slice(0, 120) ?? null,
    video: [...document.querySelectorAll('video')].map((v) => (
      v.currentSrc || v.src || '').slice(0, 80)),
  }));
  await p.screenshot({ path: path.join(dir, `${name}.png`) });
  const r = { href, final: p.url().slice(0, 80), wall: WALL.test(p.url()),
    ...info, mp4Responses: net.length };
  await p.close();
  return r;
}

export async function main(argv) {
  const [handle, label, out] = argv;
  if (!out) return 2;
  fs.mkdirSync(out, { recursive: true });
  const b = await require('playwright').chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) '
      + 'AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1' });
  const p = await ctx.newPage();
  await p.goto(`https://www.instagram.com/${handle}/`, { timeout: 40000,
    waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000);
  const head = (await p.evaluate(() => document.body.innerText))
    .slice(0, 300);
  const grid = await gridProbe(p);
  await p.screenshot({ path: path.join(out, `${label}-grid.png`) });
  const posts = [];
  const pick = [...grid.links.filter((h) => h.includes('/p/')).slice(0, 2),
    ...grid.links.filter((h) => h.includes('/reel/')).slice(0, 2)];
  for (const [i, h] of pick.entries()) {
    posts.push(await postProbe(ctx, h, out, `${label}-post${i}`));
  }
  fs.writeFileSync(path.join(out, `${label}-ig.json`),
    JSON.stringify({ label, head, grid, posts }, null, 1));
  console.log(label, 'posts seen', grid.links.length, JSON.stringify(
    grid.rows.map((r) => r.posts)), 'open', posts.map((x) =>
    (x.wall ? 'wall' : 'ok') + `/mp4:${x.mp4Responses}`).join(' '));
  await b.close();
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  process.exitCode = await main(process.argv.slice(2));
}
