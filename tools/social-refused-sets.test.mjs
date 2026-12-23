// A refused set's words are never used again: not by a retry of the same
// order, and not by a new order under another id.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

const post = (text) => ({ kind: 'post', platform: 'instagram',
  day: '2026-12-24', picture: 'Loaves', caption: { en: text } });
const AT = '2026-12-21T08:00:00Z';

function rig() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ref-'));
  const calls = { write: 0 };
  let line = 'Baked before you wake.';
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
    job: (o) => `INT-social-${o}`,
    agents: { write: async () => { calls.write++; return [post(line)]; },
      repair: async (_b, p) => p },
    pictures: async () => ({ bytes: standInPng(), standIn: true }),
    briefOf: async () => ({ business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
  return { seams, calls, say: (t) => { line = t; } };
}

test('a refused set is written again, never taken up', async () => {
  const { seams, calls, say } = rig();
  await seams.makeSet('c', 'o1', 1, AT);
  await seams.refuseSet('c', 'o1');
  say('Warm from our oven.');
  const again = await seams.makeSet('c', 'o1', 1, AT);
  assert.equal(calls.write, 2);
  assert.equal(again.pieces[0].caption.en, 'Warm from our oven.');
});

test('its words are refused under another order id too', async () => {
  const { seams } = rig();
  await seams.makeSet('c', 'o1', 1, AT);
  await seams.refuseSet('c', 'o1');
  const got = await seams.makeSet('c', 'o2', 1, AT);
  assert.match(got.pieces[0].blocked.join(), /a set you refused/);
  assert.deepEqual(got.pieces[0].files, []);
  const other = await seams.makeSet('d', 'o3', 1, AT);
  assert.equal(other.pieces[0].blocked, undefined);
});
