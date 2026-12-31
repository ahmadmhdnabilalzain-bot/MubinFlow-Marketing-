// mark-3d (T13, parity unit U6): a client's SVG mark, through the
// order's own build step, becomes a glb that a turning stage shows.
// Each test fails without the block: the catalogue has no mark-3d.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { NOTES } from './lib/web-notes.mjs';
import { readParts } from './lib/glb-read.mjs';
import { PHONE_MODEL_MAX } from './lib/web-bake-mark.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" `
  + `viewBox="0 0 100 100">${body}</svg>`;
const SQUARE = 'M10 10H90V90H10Z';
const RING = `${SQUARE} M35 35V65H65V35Z`;
const mark = (d) => svg(`<path fill="#0b3d2e" d="${d}"/>`);
const IMG = '<img src="mark.svg" alt="Marsa Roasters mark">';
const block = (props = {}, inner = IMG) => `<div data-mf-block="mark-3d"${
  Object.keys(props).length ? ` data-mf-props='${JSON.stringify(props)}'`
    : ''} style="height:420px">${inner}</div>`;

/** Builds a page; returns the result, its folder and the file list. */

/** Area of the cap triangles that face the viewer, in the xy plane. */
function frontArea(glb) {
  let area = 0;
  for (const p of readParts(glb)) {
    if (p.name === 'plinth') continue;
    for (const t of p.triangles) {
      if (!t.every((i) => p.normals[i][2] > 0.99)) continue;
      const [a, b, c] = t.map((i) => p.positions[i]);
      area += Math.abs((b[0] - a[0]) * (c[1] - a[1])
        - (c[0] - a[0]) * (b[1] - a[1])) / 2;
    }
  }
  return area;
}

const glbOf = (o) => fs.readFileSync(path.join(o.dir,
  o.r.baked[0].files[0]));

test('the catalogue lists mark-3d as a bake with a note', async () => {
  const cat = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'));
  const d = (cat.blocks ?? cat).find((b) => b.id === 'mark-3d');
  assert.ok(d, 'mark-3d is in org/web-blocks.json');
  assert.equal(d.kind, 'bake');
  assert.deepEqual(Object.keys(d.props.properties).sort(),
    ['depth', 'pose', 'stage', 'svg']);
  assert.match(NOTES['mark-3d'], /<img src=/);
});











