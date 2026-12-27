// A saved paid file is absent only where it is not there: a look that
// fails, or a bought one that is gone, is said and never bought again.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { savedPaid, savePaid } from './lib/paid-jobs.mjs';
import { takeOf } from './lib/media-piece.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
  const record = path.join(dir, 'paid-jobs', 'take');
  savePaid(record, [Buffer.from('bytes')]);
  fs.writeFileSync(`${record}.json`, '{"saved":1}');
  return { dir, record, file: path.join(dir, 'paid-jobs', 'paid', 'take-0'),
    rows: () => openRows(path.join(dir, 'order.json'), 'J-1') };
};
const loop = (file) => {
  fs.rmSync(file, { force: true });
  fs.symlinkSync(path.basename(file), file);
};

for (const bought of [true, false]) {
  test(`a look that fails is thrown, one row (bought ${bought})`, () => {
    const w = world();
    loop(w.file);
    assert.throws(() => savedPaid(w.record, 1, bought), /unreadable/);
    assert.equal(w.rows().length, 1);
  });
}

test('not there: null for a probe, held where bought', async () => {
  const w = world();
  fs.rmSync(w.file);
  assert.equal(savedPaid(w.record, 1), null);
  assert.equal(w.rows().length, 0);
  assert.throws(() => savedPaid(w.record, 1, true), /it is gone/);
  const [row] = w.rows();
  await releaseRow(path.join(w.dir, 'order.json'), 'J-1',
    { matter: row.matter, words: 'Buy it again.', by: 'account-manager' });
  assert.ok(!fs.existsSync(`${w.record}.json`), 'bought once more');
});

test('a media file whose look fails is not an empty take', () => {
  const w = world();
  loop(w.file);
  assert.throws(() => takeOf([w.file]), /unreadable/);
});
