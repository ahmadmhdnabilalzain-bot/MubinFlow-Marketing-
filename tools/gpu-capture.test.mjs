// GPU mode of tools/capture.mjs, on a local WebGL page whose first
// frame comes late (as a shader does on software WebGL): the picture
// is blank without --gpu and drawn with it.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { decodePng } from './lib/texture/png.mjs';
import { stageStats, verdict } from './lib/stage-blank.mjs';

const PAGE = `<!doctype html><html lang="en"><head><title>Shader</title>
<meta name="viewport" content="width=device-width"><style>body{margin:0;
background:#111;color:#eee}canvas{display:block;width:390px;height:420px}
</style></head><body><h1>Glass shader</h1><p>${'Words above a stage. '
  .repeat(12)}</p><a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a>
<canvas id="c" width="390" height="420"></canvas><script>
const g=document.getElementById("c").getContext("webgl");
function draw(){g.enable(g.SCISSOR_TEST);for(let i=0;i<7;i++){
g.scissor(0,i*60,390,60);g.clearColor((i%3)/2,((i+1)%3/2),0.5,1);
g.clear(g.COLOR_BUFFER_BIT);}requestAnimationFrame(draw);}
setTimeout(draw,15000);</script></body></html>`;

let server, url;
before(async () => {
  server = http.createServer((req, res) => {
    res.writeHead(req.url === '/' ? 200 : 404,
      { 'content-type': 'text/html' });
    res.end(req.url === '/' ? PAGE : 'no');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  url = `http://127.0.0.1:${server.address().port}/`;
});
after(() => server.close());

// The canvas sits under the text: pixels 260..580 down the phone view.
const CANVAS = { x0: 10, y0: 260, x1: 380, y1: 580 };

const run = promisify(execFile);

// CI's quick job has no browser: skip there, run where one exists.
// Same lookup as tools/capture.mjs (findChromium in site-look).
const hasChromium = (() => {
  try {
    const code = 'import{findChromium as f}from'
      + '"./packages/site-look/src/chromium.ts";'
      + 'process.stdout.write(f()??"")';
    return execFileSync('node', ['--import', 'tsx', '--input-type=module',
      '-e', code], { encoding: 'utf8' }).trim() !== '';
  } catch { return false; }
})();
const it = hasChromium ? test : test.skip;

async function take(extra) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'gpu-cap-'));
  await run('node', ['--import', 'tsx', 'tools/capture.mjs', url,
    '--local', '--phone-only', '--out', out, ...extra],
  { timeout: 150000 });
  const picture = decodePng(fs.readFileSync(path.join(out,
    'phone-first.png')));
  const manifest = JSON.parse(fs.readFileSync(path.join(out,
    'manifest.json'), 'utf8'));
  return { verdict: verdict(stageStats(picture, CANVAS)), manifest };
}

it('without --gpu the late canvas is photographed blank', async () => {
  const r = await take([]);
  assert.equal(r.verdict, 'blank');
  assert.equal(r.manifest.views[0].canvas, undefined);
});

it('with --gpu the capture waits and the canvas is drawn', async () => {
  const r = await take(['--gpu']);
  assert.equal(r.verdict, 'drawn');
  const c = r.manifest.views[0].canvas;
  assert.equal(c.found, true);
  assert.equal(c.drawn, true);
  assert.ok(c.waitedMs >= 5000, `waited ${c.waitedMs} ms`);
});
