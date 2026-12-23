// parity-shader-pointer (T02): a shader block takes `pointer` (off,
// follow, hold). An order places it through the assembler, a value
// outside the choice is refused in words, and in headless Chromium a
// pointer move sends the pointer to the shader (the u_p uniform) while
// reduced motion sends none.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wsp-'));
const block = (id, props) => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}' `
  + 'style="width:400px;height:240px"><p>Hero words</p></div>';
const page = (m) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>T</title></head>'
  + `<body style="margin:0"><h1>Hi</h1>${m}</body></html>`;
const build = (props, id = 'shader-aurora') => assemble(page(
  block(id, { shader: 'curtain-aurora', ...props })),
{ dir: tmp(), files: [] });

test('every shader-library block offers the pointer choice', () => {
  const shaders = [...catalogue().values()].filter((b) =>
    b.id.startsWith('shader-') && b.id !== 'shader-extra'
    && b.id !== 'shader-author-loop');
  assert.ok(shaders.length >= 10);
  for (const b of shaders) {
    const p = b.props.properties.pointer;
    assert.deepEqual(p?.enum, ['off', 'follow', 'hold'], b.id);
    assert.equal(p.default, 'off', b.id);
  }
});

test('follow and hold are placeable; a value outside is refused',
  async () => {
    for (const pointer of ['off', 'follow', 'hold']) {
      const r = await build({ pointer });
      assert.equal(r.ok, true, JSON.stringify(r.faults));
    }
    const bad = await build({ pointer: 'drag' });
    assert.equal(bad.ok, false);
    assert.match(bad.faults.join(' | '),
      /pointer: not one of the listed values/);
  });

const HAVE = fs.existsSync('/opt/pw-browsers/chromium');
const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory())
      return res.writeHead(p === '/favicon.ico' ? 204 : 404).end();
    res.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
// Wraps the GL calls so the page reports every u_p it is given.
const SPY = () => {
  const names = new WeakMap();
  const proto = WebGL2RenderingContext.prototype;
  const get = proto.getUniformLocation;
  proto.getUniformLocation = function (p, n) {
    const l = get.call(this, p, n); if (l) names.set(l, n); return l; };
  const u3 = proto.uniform3f;
  window.__up = [];
  proto.uniform3f = function (l, a, b, c) {
    if (names.get(l) === 'u_p') window.__up.push([a, b, c]);
    return u3.call(this, l, a, b, c); };
};

async function run(pointer, reduced) {
  const dir = tmp();
  const r = await assemble(page(block('shader-aurora',
    { shader: 'curtain-aurora', pointer, speed: 0 })), { dir, files: [] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const srv = keep(await serve(dir));
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const browser = await launch(chromium, { executablePath:
    await findChromium(), args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 800,
      height: 600 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const pg = await ctx.newPage();
    await pg.addInitScript(SPY);
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForSelector('[data-mf-block] canvas');
    await pg.waitForTimeout(300);
    const before = await pg.evaluate(() => window.__up.length);
    const box = await pg.locator('[data-mf-block]').boundingBox();
    await pg.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
    await pg.waitForTimeout(700);
    const left = await pg.evaluate(() => window.__up.at(-1));
    await pg.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
    await pg.waitForTimeout(700);
    const right = await pg.evaluate(() => window.__up.at(-1));
    const leaning = await pg.evaluate(() => window.__up.filter(
      (u) => u[2] > 0).length);
    return { before, left, right, leaning };
  } finally { await browser.close(); srv.close(); }
}

test('a pointer move changes the pointer uniform', { skip: !HAVE,
  timeout: 90000 }, async () => {
  const f = await run('follow', false);
  assert.ok(f.before > 0, 'frames are drawn');
  assert.ok(f.left[2] > 0.5 && f.right[2] > 0.5, 'it leans');
  assert.ok(f.left[0] < f.right[0], `left ${f.left[0]} right ${f.right[0]}`);
  const off = await run('off', false);
  assert.equal(off.left[2], 0);
  assert.equal(off.right[2], 0);
  assert.equal(off.leaning, 0);
  assert.ok(f.leaning > 10);
});

test('reduced motion sends no pointer', { skip: !HAVE, timeout: 90000 },
  async () => {
    const r = await run('follow', true);
    assert.equal(r.leaning, 0, 'no frame was given a pointer');
    assert.ok(r.before >= 1, 'the still frame was drawn');
    assert.equal(r.left[2], 0);
    assert.equal(r.right[2], 0);
  });
