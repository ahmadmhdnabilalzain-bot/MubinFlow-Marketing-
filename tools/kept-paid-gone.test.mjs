// A paid record whose file is gone: never replayed as nothing and never
// bought again by itself. One row; its release buys exactly once.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { paidOnce as site } from './lib/website-paid.mjs';
import { paidOnce as film } from './lib/social-genfilm-paid.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

// the job folder's path holds spaces, as a client's may
const world = () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kg-')),
    'a job  of two words');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
  return dir;
};
const rows = (dir) => openRows(path.join(dir, 'order.json'), 'J-1');
const bin = (dir) => path.join(dir, String(fs.readdirSync(dir,
  { recursive: true }).find((f) => String(f).endsWith('.bin'))));

const readers = {
  'the website picture': (dir, bought) => site(path.join(dir, 'order.json'),
    'website-build', async (p) => {
      const got = await p.render({ unit: 'u' }, async () => { bought();
        return { png: Buffer.from('picture'), costUsd: 1 }; });
      assert.ok(got.png?.length, 'never replayed as nothing');
      return { ok: false, code: 'not-connected' };
    }),
  'the film voice': (dir, bought) => film({ speech: async () => { bought();
    return { bytes: Buffer.from('mp3'), costUsd: 1 }; } }, dir, 'p1')
    .speech({ text: 'hi' }),
};

for (const [what, run] of Object.entries(readers)) {
  for (const [how, spoil] of [['gone', (f) => fs.rmSync(f)],
    ['cut', (f) => fs.truncateSync(f, 2)]]) {
    test(`${what} ${how}: held on one row, nothing bought`, async () => {
      const dir = world();
      let buys = 0;
      const go = async () => run(dir, () => { buys += 1; });
      await go();
      const file = bin(dir);
      const bytes = fs.readFileSync(file);
      spoil(file);
      for (let n = 0; n < 2; n += 1) {
        await assert.rejects(go, /unreadable: the paid file/);
      }
      assert.equal(buys, 1);
      assert.equal(rows(dir).length, 1);
      fs.writeFileSync(file, bytes);
      await go();
      assert.equal(buys, 1);
      assert.deepEqual(rows(dir), []);
    });
  }
  test(`${what} gone and released: bought exactly once more`, async () => {
    const dir = world();
    let buys = 0;
    const go = async () => run(dir, () => { buys += 1; });
    await go();
    fs.rmSync(bin(dir));
    await assert.rejects(go, /it is gone/);
    const [row] = rows(dir);
    await releaseRow(path.join(dir, 'order.json'), 'J-1',
      { matter: row.matter, words: 'Buy it again.', by: 'account-manager' });
    await go();
    await go();
    assert.equal(buys, 2);
    assert.deepEqual(rows(dir), []);
  });
}
