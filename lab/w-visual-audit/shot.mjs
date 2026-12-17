// One picture of a page: a full-page JPEG, kept under about 400 KB.
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';

const MAX = 400 * 1024;
const TALL = 3600; // css px; taller pages are cut, the audit says so

export async function shot(page, file) {
  const h = await page.evaluate(() => document.documentElement
    .scrollHeight);
  const vp = page.viewportSize();
  const clip = h > TALL ? { x: 0, y: 0, width: vp.width, height: TALL }
    : undefined;
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg',
    quality: 82, ...(clip ? { clip } : {}) });
  squeeze(file);
}

/** Re-encodes a picture smaller until it fits the size cap. */
export function squeeze(file) {
  for (const q of [80, 70, 60, 50, 40]) {
    if (statSync(file).size <= MAX) return;
    execFileSync('convert', [file, '-quality', String(q), file]);
  }
  for (const pct of [85, 70, 55]) {
    if (statSync(file).size <= MAX) return;
    execFileSync('convert', [file, '-resize', pct + '%', file]);
  }
}
