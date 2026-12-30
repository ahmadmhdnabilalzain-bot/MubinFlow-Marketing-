// A bought take or card picture whose file is deleted is held as bought,
// and its release buys it once.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { takeFiles } from './lib/people-shoot.mjs';
import { bought, paidOf, pendingOf, takeBytes }
  from './lib/paid-pictures.mjs';
import { journaled } from './lib/call-journal.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
  const order = path.join(dir, 'order.json');
  const release = async () => {
    const [row] = openRows(order, 'J-1');
    await releaseRow(order, 'J-1', { matter: row.matter,
      words: 'Buy it again.', by: 'account-manager' });
  };
  return { dir, release, rows: () => openRows(order, 'J-1') };
};
const find = (dir, end) => path.join(dir, String(fs.readdirSync(dir,
  { recursive: true }).find((f) => String(f).endsWith(end))));

for (const verdict of [null, { believed: true }]) {
  test(`a deleted take is held, then shot once (${!!verdict})`,
    async () => {
      const w = world();
      const files = takeFiles(w.dir, 'shot a');
      files.file('first', { bytes: Buffer.from('p'), prompt: 'x' }, verdict);
      fs.rmSync(find(w.dir, 'first.png'));
      fs.rmSync(find(w.dir, 'first.json'));
      assert.throws(() => files.filed('first'), /it is gone/);
      assert.equal(w.rows().length, 1);
      await w.release();
      assert.equal(files.filed('first'), null);
    });
}

test('an underage take keeps no picture and holds nothing', () => {
  const w = world();
  const files = takeFiles(w.dir, 'shot b');
  files.file('first', { bytes: Buffer.from('p') }, null);
  files.file('first', { bytes: Buffer.from('p') }, { underage: true });
  assert.equal(files.filed('first').bytes, null);
});

test('a deleted card picture is held, then bought once', async () => {
  const w = world();
  let buys = 0;
  const ask = () => journaled(path.join(w.dir, 'journal'), 'image',
    async () => { buys += 1; return { png: Buffer.from('p') }; })({ q: 1 });
  await ask();
  fs.rmSync(find(w.dir, '-0.json'));
  await assert.rejects(ask, /it is gone/);
  assert.equal(buys, 1);
  await w.release();
  await ask();
  assert.equal(buys, 2);
  // one release, one buy: deleted again, it is held again
  fs.rmSync(find(w.dir, '-0.json'));
  await assert.rejects(ask, /it is gone/);
  assert.equal(buys, 2);
  assert.equal(w.rows().length, 1);
});

test('a deleted filed concept take is held; released, asked once', async () => {
  const w = world();
  const paid = paidOf(w.dir, 'c1');
  await bought(paid, { drawn: 'a', prompt: 'x', talks: [],
    name: (n) => `make-${n}.png` }, async () => ({ png: Buffer.from('p') }));
  const file = path.join(w.dir, 'make-1.png');
  fs.rmSync(file);
  assert.throws(() => takeBytes(w.dir, 'make-1.png'), /it is gone/);
  assert.equal(pendingOf(paidOf(w.dir, 'c1'), 'a'), undefined);
  await w.release();
  assert.equal(pendingOf(paidOf(w.dir, 'c1'), 'a')?.to, 'make-1.png');
});

test('a concept take bought on a release is held when deleted', async () => {
  const w = world();
  const buy = () => bought(paidOf(w.dir, 'c2'), { drawn: 'a', prompt: 'x',
    talks: [], name: (n) => `make-${n}.png` },
  async () => ({ png: Buffer.from('p') }));
  const file = path.join(w.dir, 'make-1.png');
  await buy();
  fs.rmSync(file);
  assert.throws(() => takeBytes(w.dir, 'make-1.png'), /it is gone/);
  await w.release();
  await buy();
  fs.rmSync(file);
  assert.equal(pendingOf(paidOf(w.dir, 'c2'), 'a'), undefined);
  assert.throws(() => takeBytes(w.dir, 'make-1.png'), /it is gone/);
});
