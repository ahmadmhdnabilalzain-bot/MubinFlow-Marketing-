// The generative bake blocks (R2B, W-CAP-BUILD) made their picture
// from code alone: each is refused by the assembler (5bc).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';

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

// each of the three made a picture from code alone: a shader shipped
// to the hand-off folder, a clip of shader looks, and a shader a model
// wrote. The assembler refuses each by name, before anything is made
const refused = async (id, props, o) => {
  const r = await assemble(page(mount(id, props)), o);
  assert.equal(r.ok, false, id);
  assert.match(r.faults.join(), new RegExp(`${id}: refused, `));
  assert.match(r.faults.join(), /objects are never drawn in code/);
};

test('embed-target ships no shader drawn by code, for any target, and '
  + 'writes no hand-off file', async () => {
  for (const target of ['react', 'json', 'html']) {
    const o = withFrag();
    await refused('embed-target',
      { target, fragment: 'assets/scene.frag' }, o);
    assert.equal(fs.existsSync(path.join(o.dir, 'handoff')), false);
  }
});

test('scene-sequence films no shader look drawn by code', async () => {
  const o = { dir: tmp(), files: [] };
  await refused('scene-sequence', { looks: ['jade-flute-glass-001',
    'ember-rays-011'] }, o);
  assert.equal(fs.existsSync(path.join(o.dir, 'baked')), false);
});

test('shader-author-loop asks the model for no picture written as a '
  + 'shader', async () => {
  let asked = 0;
  await refused('shader-author-loop',
    { brief: 'Warm light across desert dunes at dusk' },
    { dir: tmp(), files: [], model: async () => { asked += 1; return ''; } });
  assert.equal(asked, 0);
});
