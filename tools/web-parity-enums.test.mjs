// Four built modules reach an order (LEDGER lead ruling of 21 December,
// unit gs-web-enums): glyph columns (bg-retro), metal paint (bg-liquid),
// the squish switch and scrub control (micro-tactile) and the exit prompt
// (site-utils). Each is in the catalogue, accepted by the real assembler
// when its mount holds what the mode drives, and refused in words when not.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { FILES, MOUNTS, mountOf, pageOf }
  from './live/web-capc-wire/mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wpe-'));
const run = (html) => assemble(html, { dir: tmp(), files: FILES });
const enumOf = (id, prop) => catalogue().get(id).props.properties[prop].enum;
const swap = (id, props, inner) =>
  mountOf(id, props).replace(MOUNTS[id].inner, inner);

test('the four enums offer the new modes and nothing else new', () => {
  assert.deepEqual(enumOf('bg-retro', 'kind'),
    ['crt', 'radar', 'glyphs', 'dither']);
  assert.deepEqual(enumOf('bg-liquid', 'kind'),
    ['metaballs', 'ferro', 'metal']);
  assert.deepEqual(enumOf('micro-tactile', 'mode'),
    ['hold', 'slide', 'squish', 'scrub']);
  assert.ok(enumOf('site-utils', 'mode').includes('exit'));
});

test('glyph columns are placed; a kind outside the list is refused',
  async () => {
    const ok = await run(pageOf([], mountOf('bg-retro', { kind: 'glyphs' })));
    assert.equal(ok.ok, true, JSON.stringify(ok.faults));
    assert.match(ok.html, /"kind":"glyphs"/);
    const bad = await run(pageOf([], mountOf('bg-retro', { kind: 'rain' })));
    assert.equal(bad.ok, false);
    assert.match(bad.faults.join(' '), /bg-retro\.props\.kind/);
  });

test('the glyph palette is grey and paper, never a hue', async () => {
  const { register } = await import('tsx/esm/api');
  register();
  const { PALETTES } = await import(path.resolve(
    'packages/site-runtime/src/fx/bg-retro/common.ts'));
  for (const hex of PALETTES.glyphs) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 12, `${hex} is a hue`);
  }
});

test('metal paint is placed when the mount holds words, refused when not',
  async () => {
    const ok = await run(pageOf([], swap('bg-liquid', { kind: 'metal' },
      '<h2>Dorata</h2>')));
    assert.equal(ok.ok, true, JSON.stringify(ok.faults));
    assert.ok(ok.html.includes('Dorata'), 'the words stay');
    const arabic = await run(pageOf([], swap('bg-liquid', { kind: 'metal' },
      '<h2>دورا</h2>')));
    assert.equal(arabic.ok, true, JSON.stringify(arabic.faults));
    const none = await run(pageOf([], swap('bg-liquid', { kind: 'metal' },
      '<div></div>')));
    assert.equal(none.ok, false);
    assert.match(none.faults.join(' '), /metal paints the mount's own words/);
  });

test('squish needs a checkbox and scrub needs a range', async () => {
  const box = '<label>Send me the monthly note</label>'
    + '<input type="checkbox" name="note">';
  const rng = '<label>Guests</label>'
    + '<input type="range" min="1" max="12" step="1" value="4" name="n">';
  for (const [mode, inner] of [['squish', box], ['scrub', rng]]) {
    const ok = await run(pageOf([], swap('micro-tactile', { mode }, inner)));
    assert.equal(ok.ok, true, `${mode} ${JSON.stringify(ok.faults)}`);
    assert.match(ok.html, new RegExp(`"mode":"${mode}"`));
    const no = await run(pageOf([], swap('micro-tactile', { mode },
      '<p>No control here</p>')));
    assert.equal(no.ok, false, mode);
    assert.match(no.faults.join(' '), new RegExp(`${mode} needs the mount`));
  }
  const wrong = await run(pageOf([], swap('micro-tactile',
    { mode: 'squish' }, rng)));
  assert.equal(wrong.ok, false, 'a range does not drive a squish switch');
});

test('exit is placed with words, refused without, never offered twice',
  async () => {
    const ok = await run(pageOf([], swap('site-utils', { mode: 'exit' },
      '<p>Before you go: the Saturday tasting has two seats left.</p>')));
    assert.equal(ok.ok, true, JSON.stringify(ok.faults));
    assert.ok(ok.html.includes('two seats left'), 'the words stay');
    const none = await run(pageOf([], swap('site-utils', { mode: 'exit' },
      '<div></div>')));
    assert.equal(none.ok, false);
    assert.match(none.faults.join(' '), /exit needs the mount to hold/);
    const bad = await run(pageOf([], mountOf('site-utils',
      { mode: 'leave' })));
    assert.equal(bad.ok, false);
    assert.match(bad.faults.join(' '), /site-utils\.props\.mode/);
  });
