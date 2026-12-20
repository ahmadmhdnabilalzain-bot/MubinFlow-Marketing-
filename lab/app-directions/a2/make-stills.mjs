// node make-stills.mjs  (server on 8099) -> assets/art/c1..c5.jpg
import { execSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let pw;
try { pw = await import('playwright'); } catch {
  pw = await import(`${execSync('npm root -g').toString().trim()}`
    + '/playwright/index.mjs');
}
const { chromium } = pw.default ?? pw;
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'assets/art');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
for (let i = 1; i <= 5; i++) {
  const p = await b.newPage({ viewport: { width: 1200, height: 750 } });
  await p.goto(`http://localhost:8099/still.html?look=${i}`);
  await p.waitForFunction(() => document.title === 'done', null,
    { timeout: 90000 });
  const png = path.join(out, `c${i}.png`);
  await p.locator('canvas').screenshot({ path: png });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-vf',
    'noise=alls=5:allf=t,scale=1200:-2', '-q:v', '3',
    path.join(out, `c${i}.jpg`)]);
  fs.unlinkSync(png); await p.close(); console.log('still', i);
}
await b.close();
