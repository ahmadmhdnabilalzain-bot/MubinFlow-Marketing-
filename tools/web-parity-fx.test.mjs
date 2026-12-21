// Held-out modes that an order can now place (W-PARITY-AUDIT, LEDGER
// 4vy): a strike mark on text (TX14b) and the page's keyboard shortcuts
// (CP13b). Each is in the catalogue, accepted by the real assembler,
// and a value still outside the enum is refused in words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { FILES, mountOf, pageOf } from './live/web-capc-wire/mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wpf-'));
const run = (html) => assemble(html, { dir: tmp(), files: FILES });
const enumOf = (id, prop) => catalogue().get(id).props.properties[prop].enum;

test('text-marks offers strike, and nothing outside its list', async () => {
  assert.ok(enumOf('text-marks', 'kind').includes('strike'));
  const ok = await run(pageOf([], mountOf('text-marks',
    { mode: 'mark', kind: 'strike' })));
  assert.equal(ok.ok, true, JSON.stringify(ok.faults));
  assert.match(ok.html, /data-mf-props='[^']*"kind":"strike"/);
  const bad = await run(pageOf([], mountOf('text-marks', { kind: 'wavy' })));
  assert.equal(bad.ok, false);
  assert.match(bad.faults.join(' '), /text-marks\.props\.kind/);
});

test('site-utils offers keys, and nothing outside its list', async () => {
  assert.ok(enumOf('site-utils', 'mode').includes('keys'));
  const help = '<p>J and K move down and up the page. / opens search.</p>';
  const m = mountOf('site-utils', { mode: 'keys' })
    .replace(/<p>Reading progress<\/p>/, help);
  const ok = await run(pageOf([], m));
  assert.equal(ok.ok, true, JSON.stringify(ok.faults));
  assert.ok(ok.html.includes('J and K move down'), 'the help line stays');
  const bad = await run(pageOf([], mountOf('site-utils',
    { mode: 'hotkeys' })));
  assert.equal(bad.ok, false);
  assert.match(bad.faults.join(' '), /site-utils\.props\.mode/);
});

test('keys with no words naming the shortcuts is refused', async () => {
  const m = mountOf('site-utils', { mode: 'keys' })
    .replace(/<p>Reading progress<\/p>/, '');
  const r = await run(pageOf([], m));
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /keys needs the mount to name/);
});
