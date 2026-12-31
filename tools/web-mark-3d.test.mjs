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
import { PHONE_MODEL_MAX } from './lib/web-bake-mark.mjs';

test('the catalogue lists mark-3d as a bake with a note', async () => {
  const cat = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'));
  const d = (cat.blocks ?? cat).find((b) => b.id === 'mark-3d');
  assert.ok(d, 'mark-3d is in org/web-blocks.json');
  assert.equal(d.kind, 'bake');
  assert.deepEqual(Object.keys(d.props.properties).sort(),
    ['depth', 'pose', 'stage', 'svg']);
  assert.match(NOTES['mark-3d'], /<img src=/);
});











