// A writer that never mends an unfiled figure: a new piece is asked for,
// twice at most; only then is that one piece held, and the rest are made.
// No words are drawn that the copywriter did not write.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

const AT = '2026-12-21T08:00:00Z';
const post = (day, text) => ({ kind: 'post', platform: 'instagram', day,
  picture: 'Loaves', caption: { en: text } });
const GOOD = 'Fresh bread from our oven.';
const BAD = 'Ready by 8 in the morning.';

function rig(fresh, more = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'fresh-'));
  const seen = { writes: [], drawn: 0 };
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
    job: (o) => `INT-social-${o}`,
    agents: { write: async (_b, days, _p, _c, seeds = []) => {
      seen.writes.push({ days, seeds });
      return seen.writes.length === 1
        ? [post('2026-12-24', BAD), post('2026-12-26', GOOD)]
        : [post(days[0], fresh(seen.writes.length - 1))];
    }, repair: async (_b, p) => ({ ...p, caption: { en: BAD } }),
    revise: async (_b, p) => ({ ...p, caption: { en: BAD } }) },
    pictures: async () => { seen.drawn++;
      return { bytes: standInPng(), standIn: true }; },
    briefOf: async () => ({ business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm', ...more }) });
  const kept = (id) => JSON.parse(fs.readFileSync(path.join(base, 'pieces',
    'c', 'o1', `${id}.json`), 'utf8'));
  return { seams, seen, kept };
}

test('a new piece is asked for, told what failed', async () => {
  const r = rig((n) => (n === 1 ? BAD : 'Warm loaves, every morning.'));
  const got = await r.seams.makeSet('c', 'o1', 2, AT);
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(got.pieces.map((p) => p.caption.en),
    ['Warm loaves, every morning.', GOOD]);
  assert.equal(r.seen.writes.length, 3);
  assert.match(r.seen.writes[1].seeds.join(), /figure "8"/);
  assert.equal(r.kept('p1').seat, 'copywriter');
});

test('a stubborn writer holds that one piece only', async () => {
  const r = rig(() => BAD);
  const got = await r.seams.makeSet('c', 'o1', 2, AT);
  assert.equal(got.ok, true, got.message);
  assert.match(got.pieces[0].blocked.join(), /figure "8"/);
  assert.deepEqual([got.pieces[0].files, got.pieces[0].caption], [[], {}]);
  assert.deepEqual(got.pieces[1].files, ['p2.png']);
  assert.deepEqual([r.seen.writes.length, r.seen.drawn], [3, 1]);
  // the later try writes it anew, and it is made then
  assert.equal(await r.seams.retake('c', 'o1', got.pieces[0]), undefined);
  assert.equal(r.seen.writes.length, 5);
});

test('a change that claims a figure holds the piece, never throws',
  async () => {
    const r = rig(() => BAD);
    const got = await r.seams.makeSet('c', 'o1', 2, AT);
    const p = got.pieces[1];
    const next = await r.seams.revise('c', 'o1', p, 'say when');
    assert.match(next.blocked.join(), /figure "8"/);
    assert.equal(r.kept('p2').caption.en, GOOD);
    assert.deepEqual(await r.seams.repair('c', 'o1', p, ['flat']), p);
  });
