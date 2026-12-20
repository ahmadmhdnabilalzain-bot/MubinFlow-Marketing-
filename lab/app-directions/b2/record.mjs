// node record.mjs -> reveal-flow.mp4 (60 fps, 15 s) from the real prototype.
// Time is handed to the prototype frame by frame (?clock=manual), so the
// springs and the rings run exactly as they do live, with no dropped frames.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-rec-'));
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto('file://' + path.join(here, 'index.html')
  + '?clock=manual&lang=en#/signin');
await p.evaluate(() => document.fonts.ready);
const FPS = 60, N = 15 * FPS;
const at = {
  70: () => p.click('#f1 button'),
  140: () => p.click('#f2 button[type=submit]'),
  330: () => p.click('.tabs a[data-r=concepts]'),
  400: () => p.focus('.deck'),
  420: () => p.keyboard.press('ArrowRight'),
  480: () => p.keyboard.press('ArrowRight'),
  570: () => p.click('#go'),
};
for (let i = 0; i < N; i++) {
  if (at[i]) await at[i]();
  await p.evaluate(() => MF.step(1 / 60));
  await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0')
    + '.jpg'), type: 'jpeg', quality: 88 });
}
await b.close();
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i',
  path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-crf', '26', '-preset',
  'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  path.join(here, 'reveal-flow.mp4')], { stdio: 'inherit' });
fs.rmSync(dir, { recursive: true });
console.log('reveal-flow.mp4 written');
