// Live proof of rule 5ai, one of each kind of maker, on test patterns
// and the library's own looks: film assembly, website clip, loop and a
// running real-time scene. `node --import tsx tools/live/frame-rate/
// proof.mjs <out dir>` prints the measured rows as JSON.
import 'tsx';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { measureRate } from '../../lib/frame-measure.mjs';
import { joinShots } from '../../lib/social-genfilm-ports.mjs';
import { makeGif, makeLoopMp4 } from '../../../packages/motion-html/src/gif.ts';
import { renderSequence } from
  '../../../packages/scene-sequence/src/index.ts';
import { buildShaderDemo } from
  '../../../packages/site-runtime/scripts/build-shader-demo.ts';

const out = path.resolve(process.argv[2] ?? 'out');
fs.mkdirSync(out, { recursive: true });
const at = (n) => path.join(out, n);
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const rows = [];
const row = async (maker, cls, file) => {
  const v = await measureRate(cls, file);
  rows.push({ maker, cls, bytes: fs.statSync(file).size, ok: v.ok,
    writtenFps: v.writtenFps, slowestNewFps: v.slowestNewFps,
    faults: v.faults });
};

// 1. film assembly: two generated-style 24 shots with sound, joined
const shots = [1, 2].map((i) => {
  const f = at(`shot${i}.mp4`);
  ff('-f', 'lavfi', '-i', 'testsrc2=size=540x960:rate=24:duration=3',
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', f);
  return f;
});
joinShots(shots, at('film.mp4'));
await row('film assembly (cinematic)', 'cinematic', at('film.mp4'));

// 2. website clip: a sequence of moving test cards, drawn frame by frame
const card = async (shot, _set, t, w, h) => execFileSync('ffmpeg', ['-v',
  'error', '-f', 'lavfi', '-i', `testsrc2=size=${w}x${h}:rate=30`, '-ss',
  String(t + (shot.look === 'b' ? 7 : 0)), '-frames:v', '1', '-f',
  'image2', '-c:v', 'mjpeg', 'pipe:1'], { maxBuffer: 1 << 26 });
await renderSequence({ width: 640, fps: 30, format: 'mp4', shots: [
  { look: 'a', seconds: 2 }, { look: 'b', seconds: 2,
    into: { kind: 'fade', seconds: 0.5 } }] }, at('clip.mp4'), card);
await row('website clip', 'animation', at('clip.mp4'));

// 3. loops: the GIF and the looping MP4 of one animation
ff('-f', 'lavfi', '-i', 'testsrc2=size=540x540:rate=30:duration=2',
  '-pix_fmt', 'yuv420p', at('loop-src.mp4'));
const gif = makeGif(at('loop-src.mp4'), at('loop.gif'), { width: 540 });
await row('loop (GIF)', 'animation', gif.out);
makeLoopMp4(at('loop-src.mp4'), at('loop.mp4'));
await row('loop (MP4)', 'animation', at('loop.mp4'));

// 4. a real-time scene, running, desktop and phone, while scrolling
const dir = await buildShaderDemo();
const server = http.createServer((q, s) => {
  const f = path.join(dir, path.basename(q.url.split('?')[0]));
  if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.setHeader('content-type', f.endsWith('.js') ? 'text/javascript'
    : 'text/html');
  s.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, r));
const url = `http://127.0.0.1:${server.address().port}/shaders.en.html`;
const browser = await chromium.launch({ args: ['--use-gl=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const scenes = [];
for (const [name, opts] of [['desktop', { viewport: { width: 1280,
  height: 720 } }], ['phone', devices['iPhone 13']],
  ['reduced motion', { reducedMotion: 'reduce' }]]) {
  const page = await (await browser.newContext(opts)).newPage();
  await page.goto(url);
  const r = await page.evaluate(() => new Promise((done) => {
    const sizes = () => [...document.querySelectorAll('.stage canvas')]
      .map((c) => c.width);
    const first = sizes();
    const t0 = performance.now();
    let n = 0;
    const tick = (now) => {
      n++;
      window.scrollBy(0, 6);
      if (window.scrollY + innerHeight >= document.body.scrollHeight - 2) {
        window.scrollTo(0, 0);
      }
      if (now - t0 < 8000) return requestAnimationFrame(tick);
      const host = document.querySelector('[data-demo]');
      done({ rafFps: Math.round(n / (now - t0) * 1000), first,
        last: sizes(), state: host.dataset.shaderState,
        tier: host.dataset.shaderTier });
    };
    requestAnimationFrame(tick);
  }));
  scenes.push({ profile: name, ...r });
}
await browser.close();
server.close();
console.log(JSON.stringify({ renderer: 'swiftshader (no GPU here)', rows,
  scenes }, null, 1));
