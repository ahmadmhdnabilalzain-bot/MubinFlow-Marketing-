// One list also covers the Blender templates, the environment worlds and
// the effect names: a new one that is not listed fails here (5ad).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tsImport } from 'tsx/esm/api';
import { DRAWN_BLOCKS, DRAWN_VALUES } from './lib/drawn-objects.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const ts = (p) => tsImport(path.join(ROOT, p), import.meta.url);
const refused = (block) => Object.keys(DRAWN_VALUES[block].values);
const unlisted = (names, ...lists) => names.filter((n) =>
  !lists.some((l) => l.includes(n)));

test('every Blender template is on the list', async () => {
  const { TEMPLATE_SHOWS } = await import('./lib/own-pieces.mjs');
  const found = fs.readdirSync(path.join(ROOT, 'packages/edit/engines/'
    + 'blender')).filter((f) => /^tpl_.*\.py$/.test(f));
  assert.ok(found.length >= 4);
  assert.deepEqual(unlisted(found, Object.keys(TEMPLATE_SHOWS)), []);
  assert.deepEqual(unlisted(['tpl_new.py'], Object.keys(TEMPLATE_SHOWS)),
    ['tpl_new.py']);
});

test('every environment world is listed or refused', async () => {
  const { WORLD_SHOWS } = await import('./lib/own-pieces-web.mjs');
  const { FAMILY_IDS } = await ts('packages/env-scenes/src/types.ts');
  const { PAGE_WORLDS } = await ts('packages/env-scenes/src/web-blocks.ts');
  // no page gets a world: the whole block is refused (5bc)
  assert.ok(DRAWN_BLOCKS['env-scene']);
  assert.ok(Object.keys(WORLD_SHOWS).every((w) => FAMILY_IDS.includes(w)
    || PAGE_WORLDS.includes(w)));
});

test('every effect name is listed or refused', async () => {
  const { EFFECT_SHOWS } = await import('./lib/own-pieces-web.mjs');
  const fx = await ts('packages/site-shaders/src/index.ts');
  const names = [...fx.PRESET_NAMES, ...fx.MARKETING_EFFECT_NAMES];
  assert.deepEqual(unlisted(names, Object.keys(EFFECT_SHOWS),
    refused('fx-piece')), []);
  assert.deepEqual(unlisted([...fx.FX_PIECE_NAMES],
    Object.keys(EFFECT_SHOWS)), []);
});

test('the page assembler and the library shut the same effects',
  async () => {
    const { EFFECT_SHOWS } = await import('./lib/own-pieces-web.mjs');
    const fx = await ts('packages/site-shaders/src/index.ts');
    const shut = fx.MARKETING_EFFECT_NAMES.filter(
      (n) => !fx.MARKETING_OFFERED_EFFECTS.includes(n));
    // the four grounds drawn by code are shut on both sides
    assert.deepEqual([...new Set([...shut, 'beams', 'grain', 'mesh',
      'noise'])].sort(), [...refused('fx-piece')].sort());
    const cards = Object.keys(EFFECT_SHOWS)
      .filter((n) => /cards/.test(EFFECT_SHOWS[n]));
    assert.deepEqual(cards.sort(), [...fx.MARKETING_CARD_EFFECTS].sort());
  });
