// node perf.mjs -> perf/summary.md : frame pacing on a throttled phone
// profile, with a Chrome trace taken through the DevTools protocol.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
  isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const c = await ctx.newCDPSession(p);
await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.goto('file://' + path.join(here, 'index.html') + '?lang=en#/home');
await p.evaluate(() => document.fonts.ready);
await c.send('Tracing.start', { categories: 'devtools.timeline,'
  + 'disabled-by-default-devtools.timeline.frame,v8.execute', transferMode:
  'ReturnAsStream' });
await p.evaluate(() => { window.__d = []; let l = performance.now();
  (function f(t) { window.__d.push(t - l); l = t; requestAnimationFrame(f);
  })(l); });
const routes = ['concepts', 'payment', 'progress', 'approval', 'home'];
for (const r of routes) {
  await p.evaluate((r) => { location.hash = '#/' + r; }, r);
  await p.waitForTimeout(1800);
}
await p.keyboard.press('Tab');
const d = await p.evaluate(() => window.__d.slice(5));
const done = new Promise((r) => c.once('Tracing.tracingComplete', r));
await c.send('Tracing.end');
const ev = await done;
let n = 0;
if (ev.stream) {
  for (;;) {
    const ch = await c.send('IO.read', { handle: ev.stream });
    n += ch.data.length; if (ch.eof) break;
  }
}
d.sort((a, z) => a - z);
const q = (x) => d[Math.floor(d.length * x)].toFixed(1);
const avg = d.reduce((s, v) => s + v, 0) / d.length;
const over = d.filter((v) => v > 20).length;
const md = `# Performance summary\n\nProfile: 390x844 at 2x, 4x CPU throttle,`
  + ` software WebGL (SwiftShader), five route changes in one run.\n\n`
  + `| Measure | Value |\n| --- | --- |\n| frames | ${d.length} |\n`
  + `| mean frame | ${avg.toFixed(1)} ms (${(1000 / avg).toFixed(0)} fps) |\n`
  + `| p50 | ${q(.5)} ms |\n| p95 | ${q(.95)} ms |\n| worst | `
  + `${d[d.length - 1].toFixed(1)} ms |\n| frames over 20 ms | ${over} |\n`
  + `| trace size | ${(n / 1048576).toFixed(1)} MB (not filed) |\n\n`
  + `Software rendering is slower than a phone GPU, so these numbers are`
  + ` a floor, not a ceiling. A real-device trace is still to be taken.\n`;
fs.writeFileSync(path.join(here, 'perf', 'summary.md'), md);
console.log(md);
await b.close();
