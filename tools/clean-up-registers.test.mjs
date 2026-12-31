// tools/clean-up/registers.mjs: entries of removed files leave a register.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { liveRow, markRow } from './clean-up/matrix.mjs';
import { LIVE } from './clean-up/live.mjs';
import { dropEntries } from './clean-up/registers.mjs';

const gone = new Set(['a/x.ts', 'a/y.ts']);
const run = (value) => JSON.parse(dropEntries(
  JSON.stringify(value, null, 1), gone));

test('a path in a list, a key and a record each leave', () => {
  assert.deepEqual(run({ files: ['a/x.ts', 'b.ts', 'a/y.ts'] }),
    { files: ['b.ts'] });
  assert.deepEqual(run({ 'a/x.ts': [1, 'why'], 'b.ts': [2] }),
    { 'b.ts': [2] });
  assert.deepEqual(run([{ file: 'b.ts' }, { file: 'a/y.ts', n: 1 }]),
    [{ file: 'b.ts' }]);
});

test('a list or object may be left empty, and the rest is as it was', () => {
  assert.deepEqual(run({ g: [{ files: ['a/x.ts', 'a/y.ts'] }] }),
    { g: [{ files: [] }] });
  const text = '{\n "keep": [1, 2],\n "a/x.ts": {"n": ["}"]}\n}\n';
  assert.equal(dropEntries(text, gone), '{\n "keep": [1, 2]\n}\n');
});

test('a matrix row keeps no proof that is gone', () => {
  const row = (state) => ['### C01. Lines', '', `- State: ${state}`,
    '- Backed by: a/kept.md,', '  b/gone.ts', '- Gap: none for it.', '']
    .join('\n');
  const marked = markRow(row('built'), (p) => p === 'a/kept.md', 'p.md');
  assert.match(marked, /- State: partly built/);
  assert.match(marked, /- Backed by: a\/kept\.md\n/);
  assert.match(marked, /- Gap: Removed, as no flow called it: gone\.ts\./);
  const bare = markRow(row('partly built'), () => false, 'p.md');
  assert.match(bare, /- State: not built/);
  assert.match(bare, /- Backed by: p\.md/);
});

test('a removed proof with a live part names it, and stays down', () => {
  const row = ['### AE05. Words', '', '- State: partly built',
    '- Backed by: a/kept.md', '- Gap: Removed, as no flow called it:',
    '  lexicon-check.ts, gone.ts.', ''].join('\n');
  const out = liveRow(row).replace(/\n {2}/g, ' ');
  assert.match(out, /In place of lexicon-check\.ts: dialect-markers/);
  assert.match(out, /Removed, as no flow called it: gone\.ts\./);
  assert.match(out, /Backed by: a\/kept\.md, tools\/gates\/dialect-markers/);
  assert.match(out, /State: partly built/);
  assert.equal(liveRow(liveRow(row)), liveRow(row));
});

test('every live file a row may name is in the tree', () => {
  for (const [f] of Object.values(LIVE)) assert.ok(fs.existsSync(f), f);
});
