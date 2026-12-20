#!/usr/bin/env node
// Access probe (LEDGER 4um): can a logged-out headless browser read a
// public business profile? Handles come from a file outside git:
//   node tools/social-study-probe.mjs <handles.json> <out-dir>
// handles.json: [{ "label": "bakery A", "ig": "..", "tt": "..", "fb": ".." }]
// No login, no click on follow or like, nothing is written to a page.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WALL = /accounts\/login|login\/?\?|checkpoint|\/login/i;
const WALL_TEXT = new RegExp('log in to continue|log in or sign up|'
  + "you must log in|'t log in|sign up to see", 'i');

export function verdict(page) {
  const wall = WALL.test(page.finalUrl) || WALL_TEXT.test(page.text);
  return { wall, links: page.links.length, imgs: page.imgs };
}

async function look(ctx, url, shot) {
  const p = await ctx.newPage();
  const json = [];
  p.on('response', async (r) => {
    const t = r.headers()['content-type'] ?? '';
    if (/json/.test(t) && /graphql|api|query/.test(r.url())) {
      json.push({ url: r.url().slice(0, 90), status: r.status() });
    }
  });
  let status = 0;
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded',
      timeout: 40000 });
    status = r?.status() ?? 0;
    await p.waitForTimeout(4000);
  } catch (e) { return { url, error: String(e).slice(0, 120) }; }
  const text = (await p.evaluate(() => document.body.innerText))
    .slice(0, 3000);
  const links = await p.evaluate(() => [...document.querySelectorAll('a')]
    .map((a) => a.getAttribute('href') || '')
    .filter((h) => /\/(p|reel|video|reels|posts)\//.test(h)));
  const imgs = await p.evaluate(() => document.images.length);
  const videos = await p.evaluate(() => [...document.querySelectorAll(
    'video')].map((v) => v.currentSrc || v.src).filter(Boolean).length);
  await p.screenshot({ path: shot, fullPage: false });
  const out = { status, finalUrl: p.url(), links: [...new Set(links)],
    imgs, videos, json: json.slice(0, 8), text };
  out.verdict = verdict(out);
  await p.close();
  return out;
}

export async function main(argv) {
  const [file, outDir] = argv;
  if (!file || !outDir) return 2;
  const { chromium } = require('playwright');
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const res = [];
  const sites = { ig: (h) => `https://www.instagram.com/${h}/`,
    tt: (h) => `https://www.tiktok.com/@${h}`,
    fb: (h) => `https://www.facebook.com/${h}` };
  for (const e of JSON.parse(fs.readFileSync(file, 'utf8'))) {
    for (const [k, f] of Object.entries(sites)) {
      if (!e[k]) continue;
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) '
          + 'AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1' });
      const slug = `${e.label.replace(/ /g, '-')}-${k}`;
      const r = await look(ctx, f(e[k]), path.join(outDir, `${slug}.png`));
      delete r.url;
      res.push({ label: e.label, site: k, ...r, text: r.text?.slice(0, 400) });
      console.log(slug, r.status, r.verdict?.wall ? 'WALL' : 'open',
        'links', r.links?.length, 'imgs', r.imgs, 'video', r.videos);
      await ctx.close();
    }
  }
  await b.close();
  fs.writeFileSync(path.join(outDir, 'probe.json'),
    JSON.stringify(res, null, 1));
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  process.exitCode = await main(process.argv.slice(2));
}
