// Renders views and a turntable loop with the browser that is already
// on the machine (playwright chromium, software GL).
import { rgbTo709 } from '../rec709.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const MIME = {
  '.html': 'text/html',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
};

export function serve(root, heldDir) {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    const file = u.startsWith('/held/')
      ? path.join(heldDir, u.slice(6))
      : path.join(root, u);
    if (!file.startsWith(root) && !file.startsWith(heldDir)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, buf) => {
      if (err) return res.writeHead(404).end();
      res.writeHead(200, {
        'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
      });
      res.end(buf);
    });
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

export async function openViewer(root, heldDir) {
  const { chromium } = require('playwright');
  const srv = await serve(root, heldDir);
  const browser = await chromium.launch({
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(
    `http://127.0.0.1:${srv.address().port}/tools/lib/asset-3d/viewer.html`,
  );
  await page.waitForFunction('window.mfReady === true');
  const close = async () => {
    await browser.close();
    srv.close();
  };
  return { page, errors, close };
}

const toBuf = (d) => Buffer.from(d.split(',')[1], 'base64');

export async function shoot(page, az, size) {
  const d = await page.evaluate(([a, s]) => window.mfShot(a, s), [az, size]);
  return toBuf(d);
}

/** Encode jpeg frames from `frames()` into a looping mp4. */
export async function encodeLoop(out, fps, count, frameAt) {
  const args = [
    '-y',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-c:v',
    'mjpeg',
    '-i',
    '-',
    '-vf',
    rgbTo709(),
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '24',
    '-movflags',
    '+faststart',
    out,
  ];
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
  const done = new Promise((ok, no) =>
    ff.on('close', (c) => (c === 0 ? ok() : no(new Error(`ffmpeg exit ${c}`)))),
  );
  for (let i = 0; i < count; i++) {
    const buf = await frameAt((i / count) * 360);
    if (!ff.stdin.write(buf))
      await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
}

export function toWebp(src, out, size = 384) {
  return new Promise((ok, no) => {
    const a = [
      '-y',
      '-i',
      src,
      '-vf',
      `scale=${size}:${size}`,
      '-c:v',
      'libwebp',
      '-quality',
      '80',
      out,
    ];
    const ff = spawn('ffmpeg', a, { stdio: 'ignore' });
    ff.on('close', (c) => (c === 0 ? ok() : no(new Error(`webp exit ${c}`))));
  });
}
