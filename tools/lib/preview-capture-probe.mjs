// The free capture probe of the concept-preview preflight (am-38): one
// tiny local page captured through the floor's own capture path, in a
// fresh `node --import tsx` process, the loader the order run uses. A
// browser-side function broken by tsx's name helper fails here, for
// nothing, and not in a paid run's reference captures. No model, no
// judge, no network beyond this machine.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAPTURE = path.join(HERE, '..', 'capture.mjs');
const PAGE = '<!doctype html><html lang="en"><head><title>Probe</title>'
  + '<style>body{margin:0;font-family:Arial}header{position:fixed;top:0;'
  + 'left:0;right:0;height:50px;background:#123}section{height:600px;'
  + 'padding:70px 20px}</style></head><body><header>Probe</header>'
  + '<section><h1>Probe</h1><p>One page.</p><canvas width="40" '
  + 'height="40"></canvas></section><section><h2>Two</h2><p>Second '
  + 'band.</p></section><footer><p>End</p></footer>'
  + '<div id="cookie-box" style="position:fixed;bottom:0;left:0;right:0;'
  + 'background:#eee;padding:12px"><p>We use cookies.</p><button '
  + 'onclick="this.parentNode.remove()">Reject all</button></div>'
  + '</body></html>';

/** Runs the capture command on `url`; { code, out } (out: both streams). */
function child(url, dir, ms) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, ['--import', 'tsx', CAPTURE, url,
      '--local', '--out', dir], { cwd: path.join(HERE,
      '..', '..'), stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    const add = (b) => { out += b; };
    p.stdout.on('data', add);
    p.stderr.on('data', add);
    const timer = setTimeout(() => p.kill('SIGKILL'), ms);
    p.on('close', (code) => { clearTimeout(timer); resolve({ code, out }); });
    p.on('error', (e) => { clearTimeout(timer);
      resolve({ code: 1, out: String(e.message) }); });
  });
}

/** The first full picture of a size a capture filed, with its size
 * in bytes; or null. */
function pictureOf(dir, size) {
  const re = new RegExp(`${size}-full\\.png$`);
  const hit = fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true })
    .find((f) => re.test(String(f))) : undefined;
  if (!hit) return null;
  const file = path.join(dir, String(hit));
  return { file, bytes: fs.statSync(file).size };
}

/** The reasons the floor capture path fails on one local page; [] when
 * it works. `ms`: the most the capture may take. */
export async function captureFaults(ms = 150000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'capture-probe-'));
  const server = http.createServer((_q, r) => {
    r.setHeader('content-type', 'text/html'); r.end(PAGE); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  try {
    const url = `http://127.0.0.1:${server.address().port}/`;
    const { code, out } = await child(url, path.join(dir, 'c'), ms);
    const pics = ['desktop', 'phone'].map((z) => pictureOf(
      path.join(dir, 'c'), z));
    const bad = code !== 0 || pics.some((x) => !x || x.bytes < 100)
      || /ReferenceError|is not defined/.test(out);
    return bad ? [`the floor capture path failed on a local page `
      + `(am-38): ${out.trim().split('\n').slice(-3).join(' | ')
        .slice(0, 300) || 'no picture was filed'}`] : [];
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
