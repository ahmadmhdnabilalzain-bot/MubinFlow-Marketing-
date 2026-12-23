// The generative bake blocks reach a page through the assembler: a
// scene-sequence clip, a shader written from the client's brief and
// the embed-target files (R2B, W-CAP-BUILD). Each test fails when the
// block cannot be placed from an order.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from './lib/web-assemble.mjs';

const have = fs.existsSync('/opt/pw-browsers/chromium')
  || process.env.CHROMIUM_PATH;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wbg-'));
const mount = (id, props, inner = '<p>Our spice souk, Deira.</p>') =>
  `<div data-mf-block="${id}"${props ? ` data-mf-props='${JSON.stringify(
    props)}'` : ''}>${inner}</div>`;
const page = (m) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1>${m}</body></html>`;
const FRAG = `#version 300 es
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m;
out vec4 o;
void main(){ vec2 q=gl_FragCoord.xy/u_res;
  o=vec4(q.x, .5+.5*sin(u_t+q.y*4.), q.y, 1.); }`;
const withFrag = () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'assets/scene.frag'), FRAG);
  return { dir, files: ['assets/scene.frag'] };
};

test('embed-target writes the files of the chosen target into '
  + 'handoff/ and the page links them', async () => {
  for (const target of ['react', 'json', 'html']) {
    const o = withFrag();
    const r = await assemble(page(mount('embed-target',
      { target, fragment: 'assets/scene.frag' })), o);
    assert.equal(r.ok, true, r.faults);
    assert.match(r.html, new RegExp(`handoff/embed-${target}/`));
    const dir = path.join(o.dir, 'handoff', `embed-${target}`);
    assert.ok(fs.readdirSync(dir).length >= 1, target);
    assert.deepEqual(r.baked.map((b) => b.id), ['embed-target']);
  }
});

test('embed-target refuses a fragment that is not a file of the '
  + 'order, a bad scene and a target over the size gate', async () => {
  const o = withFrag();
  const miss = await assemble(page(mount('embed-target',
    { fragment: 'assets/other.frag' })), o);
  assert.match(miss.faults.join(), /must be a file of this order/);
  fs.writeFileSync(path.join(o.dir, 'assets/scene.frag'), 'void main(){}');
  const bad = await assemble(page(mount('embed-target',
    { fragment: 'assets/scene.frag' })), o);
  assert.match(bad.faults.join(), /could not be baked: .*#version 300 es/);
  const big = `${FRAG}\n// ${crypto.randomBytes(8000).toString('base64')}`;
  fs.writeFileSync(path.join(o.dir, 'assets/scene.frag'), big);
  const heavy = await assemble(page(mount('embed-target',
    { fragment: 'assets/scene.frag' })), o);
  assert.match(heavy.faults.join(), /gzip bytes, over/);
});

test('scene-sequence refuses an unknown look in words that name '
  + 'some that exist', async () => {
  const r = await assemble(page(mount('scene-sequence',
    { looks: ['jade-flute-glass-001', 'no-such-look-9'] })),
  { dir: tmp(), files: [] });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /no such look: no-such-look-9; for example/);
  const one = await assemble(page(mount('scene-sequence',
    { looks: ['jade-flute-glass-001'] })), { dir: tmp(), files: [] });
  assert.match(one.faults.join(), /too few items/);
});

test('scene-sequence bakes a clip of its looks, with a poster, and '
  + 'the page plays it as a baked-video', { skip: !have }, async () => {
  const o = { dir: tmp(), files: [] };
  const r = await assemble(page(mount('scene-sequence', { looks: [
    'jade-flute-glass-001', 'ember-rays-011'], shotSeconds: 1,
  joinSeconds: 0.3, width: 320 })), o);
  assert.equal(r.ok, true, r.faults);
  const mp4 = r.baked[0].files.find((f) => f.endsWith('.mp4'));
  const j = JSON.parse(spawnSync('ffprobe', ['-v', 'error',
    '-count_frames', '-select_streams', 'v:0', '-show_entries',
    'stream=nb_read_frames,codec_name', '-of', 'json',
    path.join(o.dir, mp4)]).stdout);
  assert.equal(j.streams[0].codec_name, 'h264');
  // two 1 s shots joined by 0.3 s at 30 fps: 1.7 s = 51 frames
  assert.equal(Number(j.streams[0].nb_read_frames), 51);
  assert.match(r.html, /data-mf-block="baked-video"/);
  assert.ok(fs.existsSync(path.join(o.dir, mp4.replace('.mp4', '.jpg'))));
});

const DUNES = 'Warm dunes.\n```glsl\n// pass: dunes\nvec3 shade(vec2 p){\n'
  + '  vec2 w=lp(.6*u_drift);\n'
  + '  float h=-.2+.15*sin(p.x*2.+w.x*3.)+.05*fbm(p*2.+w);\n'
  + '  float m=smoothstep(.01,-.01,p.y-h);\n'
  + '  vec3 sky=ramp(.7+.25*p.y);\n  vec3 sand=ramp(.2+.3*fbm(p*3.+w));\n'
  + '  return mix(sky,sand,m)*u_i;\n}\n```';
const brief = { brief: 'Warm light moving across desert dunes at dusk' };

test('shader-author-loop refuses a build that holds no model, and a '
  + 'model that writes no shader', { skip: !have }, async () => {
  const none = await assemble(page(mount('shader-author-loop', brief)),
    { dir: tmp(), files: [] });
  assert.match(none.faults.join(), /holds no model/);
  const bad = await assemble(page(mount('shader-author-loop', brief)),
    { dir: tmp(), files: [], model: async () => 'I cannot do that.' });
  assert.equal(bad.ok, false);
  assert.match(bad.faults.join(), /shader was not accepted/);
});

test('shader-author-loop bakes the shader the model port wrote: a '
  + '12 s loop clip and its GLSL source', { skip: !have }, async () => {
  const o = { dir: tmp(), files: [] };
  const asked = [];
  const r = await assemble(page(mount('shader-author-loop', brief)), { ...o,
    model: async (q) => { asked.push(q.prompt); return DUNES; } });
  assert.equal(r.ok, true, r.faults);
  assert.match(asked[0], /desert dunes at dusk/);
  const files = r.baked[0].files;
  assert.ok(files.some((f) => f.endsWith('.frag')));
  const mp4 = files.find((f) => f.endsWith('.mp4'));
  const j = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'json', path.join(o.dir, mp4)]).stdout);
  assert.equal(Math.round(Number(j.format.duration)), 12);
});

test('an accepted page shader is kept: a rebuild asks the model for '
  + 'nothing', { skip: !have }, async () => {
  const keep = tmp();
  let asked = 0;
  const model = async () => { asked += 1; return DUNES; };
  const html = page(mount('shader-author-loop', brief));
  const first = await assemble(html, { dir: tmp(), files: [], model, keep });
  assert.equal(first.ok, true, first.faults);
  // the rebuild of a page holds no model at all
  const again = await assemble(html, { dir: tmp(), files: [], keep });
  assert.equal(again.ok, true, again.faults);
  assert.equal(asked, 1);
  const other = { brief: 'Cool water light over pale stone' };
  await assemble(page(mount('shader-author-loop', other)),
    { dir: tmp(), files: [], model, keep });
  assert.equal(asked, 2);
});
