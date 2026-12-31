// Review round 2 (w-review web): mark-3d hands its stage the model it
// made by name; a block that names no model keeps the order's own,
// never the mark's. Two models in one order.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { svgToGlb } from './svg-to-3d.mjs';
import { page } from './live/web-adapters/markup-page.mjs';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
  + '<path fill="#0b3d2e" d="M10 10H90V90H10Z"/></svg>';
const mark = '<div data-mf-block="mark-3d" data-mf-props=\'{"stage":'
  + '"atmos-hero"}\' style="height:420px"><img src="mark.svg" '
  + 'alt="Marsa mark"></div>';
const own = (id) => `<div data-mf-block="${id}" style="height:420px">`
  + '<p>The client\'s own model, shown on a stage.</p></div>';
const modelOf = (html, id) => JSON.parse(new RegExp(`data-mf-block="${id}"`
  + '[^>]*data-mf-props=\'([^\']*)\'').exec(html)[1].replace(/\\u0020/g,
  ' ')).model ?? null;

async function build(html) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rw-mark-'));
  fs.writeFileSync(path.join(dir, 'mark.svg'), SVG);
  fs.writeFileSync(path.join(dir, 'own.glb'),
    (await svgToGlb(SVG, { depth: 0.1, pose: 'upright' })).glb);
  return { dir, r: await assemble(page([html]), { dir,
    files: ['own.glb', 'mark.svg'] }) };
}

test('the mark stage takes the mark model, the other block the '
  + 'client\'s own', async () => {
  const { r } = await build(`${mark}${own('post-grade')}`);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const files = (id) => new RegExp(`data-mf-block="${id}"[^>]*`
    + 'data-mf-props=\'([^\']*)\'').exec(r.html)[1];
  assert.match(files('atmos-hero'), /baked\/mark-[0-9a-f]{10}\.glb/);
  assert.match(files('post-grade'), /own\.glb/);
  assert.ok(!/baked\/mark-/.test(files('post-grade')));
});

test('a named model that is not a model of the order is refused',
  async () => {
    const { r } = await build(`<div data-mf-block="post-grade" `
      + 'data-mf-model="nope.glb" style="height:420px"><p>Words here '
      + 'for the fallback.</p></div>');
    assert.equal(r.ok, false);
    assert.match(r.faults.join(), /not a model file of this order/);
  });
