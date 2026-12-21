// The sticker peel reaches an order (W-PARITY-AUDIT, parity-paper-peel,
// LEDGER 4vy): paper-fx offers mode corner (the sticker peel), the
// assembler accepts it, a beige back is refused in words, and the page
// check agrees with the runtime's own beige rule on every colour tried.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { isBeige } from './lib/web-runtime/fx/checks.mjs';
import { FILES, MOUNTS, mountOf, pageOf }
  from './live/web-capc-wire/mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wpp-'));
const run = (html) => assemble(html, { dir: tmp(), files: FILES });
const sticker = (over) => mountOf('paper-fx', { mode: 'corner', ...over })
  .replace(MOUNTS['paper-fx'].inner, '<p>Night market, Dubai</p>');

test('paper-fx offers corner and a flap colour', () => {
  const p = catalogue().get('paper-fx').props.properties;
  assert.ok(p.mode.enum.includes('corner'));
  assert.equal(p.flap.pattern, '^#[0-9a-fA-F]{6}$');
});

test('a sticker with a grey or brand back is placed', async () => {
  for (const over of [{}, { flap: '#0b6e4f' }]) {
    const r = await run(pageOf([], sticker(over)));
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    assert.match(r.html, /"mode":"corner"/);
    assert.ok(r.html.includes('Night market, Dubai'), 'the words stay');
  }
});

test('a beige back is refused in words', async () => {
  const r = await run(pageOf([], sticker({ flap: '#f4f1e8' })));
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /beige or cream/);
  const bad = await run(pageOf([], sticker({ flap: 'beige' })));
  assert.equal(bad.ok, false);
  assert.match(bad.faults.join(' '), /paper-fx\.props\.flap/);
});

test('the page check and the runtime agree on what is beige', async () => {
  register();
  const rt = await import(path.resolve(
    'packages/site-runtime/src/fx/paper-fx/flap.ts'));
  for (let i = 0; i < 4096; i += 7) {
    const hex = `#${(i * 4099 % 16777216).toString(16).padStart(6, '0')}`;
    assert.equal(isBeige(hex), rt.isBeige(hex), hex);
  }
  for (const hex of ['#d9d4c7', '#f4f1e8', '#e4e7eb', '#0b6e4f']) {
    assert.equal(isBeige(hex), rt.isBeige(hex), hex);
  }
});
