// node record.mjs [port]  ->  video/frames/*.jpg then reveal-60fps.mp4
// Steps the real prototype on a fake clock, 1/60 s per frame, so the
// frame rate of the file is exact whatever the recording machine does.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const port = process.argv[2] || 8099;
const base = `http://localhost:${port}/index.html`;
const GL = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const dir = path.join(here, 'video/frames');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: GL });
const page = await (await browser.newContext({
  viewport: { width: 1280, height: 720 } })).newPage();
let n = 0;
async function segment(url, frames, acts = {}) {
  await page.clock.install({ time: 0 });
  await page.goto(url);
  await page.waitForTimeout(400);
  for (let f = 0; f < frames; f++) {
    if (acts[f]) await acts[f]();
    await page.clock.runFor(1000 / 60);
    await page.screenshot({ path: path.join(dir,
      `f${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88 });
  }
}
await segment(`${base}#/signin`, 150, {
  80: () => page.fill('input[name=mail]', 'noura@yourbrand.ae') });
const digits = '482915';
const acts = {};
digits.split('').forEach((d, i) => {
  acts[50 + i * 8] = () => page.locator('.otp input').nth(i).fill(d); });
acts[330] = () => page.evaluate(() => { location.hash = '#/concepts'; });
acts[470] = () => page.click('.copt[data-n="3"]');
acts[540] = () => page.click('#go');
acts[600] = () => page.click('.sheet .pillbtn.main');
await segment(`${base}?step=code#/signin`, 750, acts);
await browser.close();
console.log('frames', n);
execSync(`ffmpeg -y -framerate 60 -i ${dir}/f%05d.jpg -c:v libx264 `
  + '-pix_fmt yuv420p -crf 20 -r 60 -movflags +faststart '
  + `${path.join(here, 'video/reveal-60fps.mp4')}`, { stdio: 'inherit' });
