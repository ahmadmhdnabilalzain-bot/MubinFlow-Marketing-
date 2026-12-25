// Live proof of rule 5ai on a running built page and on delivery: the
// page check on the shader demo, the governor on a screen of 120 hertz,
// and a film delivered with and without its class.
// `node --import tsx tools/live/frame-rate/pages.mjs <out dir>`
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from 'playwright';
import { measureSite } from '../../lib/page-rate.mjs';
import { profileCheck } from '../../../packages/host-prod/src/check.ts';
import { buildShaderDemo } from
  '../../../packages/site-runtime/scripts/build-shader-demo.ts';

const out = path.resolve(process.argv[2] ?? 'out');
fs.mkdirSync(out, { recursive: true });
const demo = await buildShaderDemo();
const site = path.join(out, 'site');
fs.cpSync(demo, site, { recursive: true });
fs.rmSync(path.join(site, 'shaders.ar.html'));

// 1. the page check as delivery runs it, and with the probe replaced
const real = await measureSite(site);
const measured = await measureSite(site, { gpu: async () => 'stand-in',
  dwellMs: 1500 });
const brief = (r) => ({ ok: r.ok, held: r.held, faults: r.faults.length,
  first: r.faults.slice(0, 3) });

// 2. the governor with the frame limit lifted: how often effects draw
const browser = await chromium.launch({ args: [
  '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
const page = await browser.newPage();
await page.setContent('<body></body>');
const { build } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('esbuild');
const js = await build({ stdin: { contents: 'import {nextFrame, share} from '
  + '"./tools/lib/governor.mjs"; window.gov = nextFrame; '
  + 'window.share = share;', resolveDir:
  process.cwd() }, bundle: true, write: false, format: 'iife' });
await page.addScriptTag({ content: js.outputFiles[0].text });
const rates = await page.evaluate(() => new Promise((done) => {
  let raw = 0, governed = 0;
  const t0 = performance.now();
  const a = () => { raw++; if (performance.now() - t0 < 2000) {
    requestAnimationFrame(a); } };
  const b = () => { governed++; if (performance.now() - t0 < 2000) {
    window.gov(b); } else done({ rawPerSecond: Math.round(raw / 2),
    governedPerSecond: Math.round(governed / 2) }); };
  requestAnimationFrame(a); window.gov(b);
}));
// a heavy effect (50 ms of work a frame) on the same governor
const heavy = await page.evaluate(() => new Promise((done) => {
  const t0 = performance.now();
  const c = () => {
    const from = performance.now();
    while (performance.now() - from < 50);
    if (from - t0 < 9000) window.gov(c); else done(window.share());
  };
  window.gov(c);
}));
rates.shareAfterSlowFrames = heavy;
await browser.close();

// 3. a film at the delivery check, with and without its class
const film = path.join(out, 'film.mp4');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'testsrc2=size=1080x1920:rate=24', '-f', 'lavfi', '-i', 'sine=r=48000',
  '-t', '3', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
  film]);
const classes = {};
for (const rateClass of [undefined, 'cinematic', 'animation', 'film']) {
  const r = await profileCheck(() => '2026-12-23')({ client: 'demo',
    platform: 'instagram', kind: 'video', file: 'film.mp4', path: film,
    rateClass });
  classes[rateClass ?? 'none'] = r.ok ? 'passes'
    : r.differences.filter((d) => /frame|class/.test(d));
}
console.log(JSON.stringify({ pageCheckHere: brief(real),
  pageCheckProbeReplaced: brief(measured), governor: rates,
  delivery24fpsFilm: classes }, null, 1));
