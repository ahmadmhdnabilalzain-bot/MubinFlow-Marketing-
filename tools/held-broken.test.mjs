// A held.json nobody can read never counts as "nothing held": its order
// stops with one row for the Account Manager, the file is kept beside it,
// and the other orders go on.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileHeldIn } from './lib/held-file.mjs';
import { heldList, writeList } from './lib/held-list.mjs';
import { changeRows, openRows } from './lib/held-rows.mjs';
import { heldRoad, releaseLogo } from './lib/logo-held.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';

const { heldFor, tellHeld } = await import('./lib/people-takes.mjs');

const BAD = { broken: '[{"kind":"held",', empty: '' };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'held-broken-'));
const orderDir = (job, text, sub = '.') => {
  const dir = path.join(root, job);
  fs.mkdirSync(path.join(dir, sub), { recursive: true });
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: job }));
  if (text !== undefined) {
    fs.writeFileSync(path.join(dir, sub, 'held.json'), text);
  }
  return dir;
};
const kept = (dir) => fs.readdirSync(dir)
  .filter((n) => n.startsWith('held.json.unreadable-'))
  .map((n) => fs.readFileSync(path.join(dir, n), 'utf8'));
const failed = async () => ({ ok: false, message: 'no' });

/** One row, to the Account Manager, the bad text kept, read again alike. */
function alarmed(rows, dir, job, text, sub = '.') {
  assert.deepEqual(rows.map((r) => [r.order, r.matter]),
    [[job, 'held.json']]);
  assert.equal(openRows(path.join(dir, 'order.json'), job).length, 1);
  assert.deepEqual(kept(path.join(dir, sub)), [text]);
  const [row] = JSON.parse(fs.readFileSync(path.join(dir, sub,
    'held.json'), 'utf8'));
  assert.equal(row.to, 'account-manager');
  assert.match(row.why, /could not be read and is kept as held\.json\./);
}

const ROADS = {
  logo: (dir, job) => heldRoad(dir, job, failed),
  make: (dir, job) => heldMake(dir, job, failed),
  step: (dir, job) => withOutcome(path.join(dir, 'order.json'), failed,
    job),
};

for (const [road, run] of Object.entries(ROADS)) {
  for (const [kind, text] of Object.entries(BAD)) {
    test(`${road}: a ${kind} held.json holds its order alone`, async () => {
      const job = `${road}-${kind}`;
      const dir = orderDir(job, text);
      const other = orderDir(`${job}-other`);
      const r = await run(dir, job);
      assert.equal(r.code, 'held');
      alarmed(r.held, dir, job, text);
      assert.deepEqual(openRows(path.join(other, 'order.json'),
        `${job}-other`), []);
      assert.equal((await run(other, `${job}-other`)).code, undefined);
    });
  }
}

test('people: a broken held.json holds every matter of its order', () => {
  const dir = orderDir('people-1', BAD.broken, 'people');
  assert.equal(heldFor(dir, 'talk-9')?.matter, 'held.json');
  alarmed(openRows(path.join(dir, 'order.json'), 'people-1'), dir,
    'people-1', BAD.broken, 'people');
  tellHeld(dir, 'talk-9', 'refused twice', 'people-1');
  assert.equal(openRows(path.join(dir, 'order.json'), 'people-1').length,
    2);
});

test('a row filed in a folder with a broken list keeps both', () => {
  const dir = path.join(root, 'bare-1');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'held.json'), BAD.broken);
  fileHeldIn(dir, { order: 'bare-1', matter: 'm', seat: 'copywriter',
    why: 'w' });
  assert.deepEqual(openRows(path.join(dir, 'order.json'), 'bare-1')
    .map((r) => r.matter), ['held.json', 'm']);
  assert.deepEqual(kept(dir), [BAD.broken]);
});

for (const [road, release] of Object.entries({ logo: releaseLogo,
  social: releasePiece })) {
  test(`${road}: the answer releases the row; the bad file stays`,
    async () => {
      const job = `release-${road}`;
      const dir = orderDir(job, BAD.broken);
      await heldRoad(dir, job, failed);
      await release(dir, job, { matter: 'held.json', words: 'Looked at.',
        by: 'A. Person' });
      assert.deepEqual(openRows(path.join(dir, 'order.json'), job), []);
      assert.deepEqual(kept(dir), [BAD.broken]);
    });
}

test('a null in a held list loses no row and stops no road', () => {
  const row = { kind: 'held', order: 'J9', matter: 'm', why: 'w',
    at: 'a', seat: 'account-manager' };
  const dir = orderDir('J9', JSON.stringify([null, row, null]));
  const file = path.join(dir, 'order.json');
  const list = path.join(dir, 'held.json');
  assert.deepEqual(heldList(list, 'J9'), [row]);
  assert.deepEqual(openRows(file, 'J9').map((r) => r.matter), ['m']);
  changeRows(file, 'J9', 'm', (r) => ({ ...r, why: 'seen' }));
  assert.deepEqual(openRows(file, 'J9').map((r) => r.why), ['seen']);
  // a list written with a null in it is written without it
  fs.writeFileSync(list, JSON.stringify([null, row]));
  writeList(list, [null, row]);
  assert.deepEqual(JSON.parse(fs.readFileSync(list, 'utf8')), [row]);
  assert.deepEqual(kept(dir), []);
  // the order's own approvals may hold one too
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J9',
    approvals: [null, { ...row, matter: 'own' }] }));
  assert.deepEqual(openRows(file, 'J9').map((r) => r.matter),
    ['own', 'm']);
  changeRows(file, 'J9', 'own', () => null);
  assert.deepEqual(openRows(file, 'J9').map((r) => r.matter), ['m']);
});
