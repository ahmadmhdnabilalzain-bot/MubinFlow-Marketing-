// The frames of the sector comparison (LEDGER 5af): the finished site is
// shot at even steps down the page, desktop and phone, and each
// reference's frames are read from a folder outside the repository
// (MF_BAR_FRAMES/<row>/<reference>/desktop-1.png, phone-1.png), since
// captures of other people's sites are never kept here.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './site-qa-serve.mjs';

export const DEVICES = { desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 } };
export const WANTED = 6;
export const LEAST_FRAMES = 3;
export const LEAST_REFERENCES = 3;

export const slugOf = (name) => String(name).toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const framesOf = (dir, device) => (fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => new RegExp(`^${device}-\\d+\\.png$`)
    .test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => path.join(dir, f)) : []);

/** The row's references that have frames: [{ name, desktop, phone }]. */
export function referenceFrames(row, references,
  root = process.env.MF_BAR_FRAMES) {
  if (!root) return [];
  return references.map((r) => {
    const dir = path.join(root, row, slugOf(r.name));
    return { name: r.name, desktop: framesOf(dir, 'desktop'),
      phone: framesOf(dir, 'phone') };
  }).filter((r) => r.desktop.length >= LEAST_FRAMES
    && r.phone.length >= LEAST_FRAMES);
}

/** The same number for every site: never more than any of them has. */
export const sameCount = (sites) => Math.min(WANTED, ...sites.flatMap(
  (s) => [s.desktop.length, s.phone.length]));

/** `n` of the frames, spread evenly, the first and last kept. */
export const spread = (files, n) => Array.from({ length: n }, (_, i) =>
  files[Math.round(i * (files.length - 1) / Math.max(1, n - 1))]);

async function shootDevice(browser, url, device, out) {
  const page = await browser.newPage({ viewport: DEVICES[device] });
  await page.goto(url, { waitUntil: 'networkidle' });
  const tall = await page.evaluate(() =>
    document.documentElement.scrollHeight);
  const reach = Math.max(0, tall - DEVICES[device].height);
  const files = [];
  for (let i = 0; i < WANTED; i += 1) {
    await page.evaluate((y) => window.scrollTo(0, y),
      Math.round(reach * i / (WANTED - 1)));
    await page.waitForTimeout(700);
    files.push(path.join(out, `${device}-${i + 1}.png`));
    await page.screenshot({ path: files.at(-1) });
  }
  await page.close();
  return files;
}

/** Shoots the built folder at both sizes: { desktop, phone }. */
export async function shootSite(dir) {
  const { chromium } = await import('playwright');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-frames-'));
  const site = await serve(dir);
  const browser = await chromium.launch();
  try {
    return { desktop: await shootDevice(browser, site.origin, 'desktop',
      out), phone: await shootDevice(browser, site.origin, 'phone', out) };
  } finally { await browser.close(); await site.close(); }
}
