// The beat check's own plumbing (LEDGER 4nh): how a verdict is filed
// and how the arguments are read. The judging itself is tested in
// packages/marketing/tests/marketing/services/floor-pair.test.ts and the
// record in effects-beat.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileVerdict, parseArgs } from './effects-beat.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const v = (effect, rival, piece, round, outcome = 'win') => ({ effect,
  round, outcome, rival: { id: rival, piece } });

test('4nh: a verdict of the same pair and round replaces the old one', () => {
  const rec = { verdicts: [v('orb', 'horizonx', 'a', 1, 'lose')] };
  fileVerdict(rec, v('orb', 'horizonx', 'a', 1, 'win'));
  assert.equal(rec.verdicts.length, 1);
  assert.equal(rec.verdicts[0].outcome, 'win');
});

test('4nh: a later round is kept beside the earlier one, in order', () => {
  const rec = { verdicts: [v('orb', 'horizonx', 'a', 2)] };
  fileVerdict(rec, v('orb', 'horizonx', 'a', 1, 'lose'));
  fileVerdict(rec, v('blob', 'horizonx', 'a', 1));
  assert.deepEqual(rec.verdicts.map((x) => `${x.effect}${x.round}`),
    ['blob1', 'orb1', 'orb2']);
});

test('4nh: the arguments are read, an unknown one refused', () => {
  assert.deepEqual(parseArgs(['--said', 'what I made',
    '--effect', 'orb', '--round', '2']),
    { effect: 'orb', round: 2, said: 'what I made' });
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
});

test('4nh: the rivals file keeps HorizonX first and pairs that exist',
  () => {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT,
      'org/design-rivals.json'), 'utf8'));
    assert.equal(c.rivals[0].id, 'horizonx');
    assert.ok(c.rivals.length >= 6);
    for (const p of c.pairs) {
      const r = c.rivals.find((x) => x.id === p.rival);
      assert.ok(r, `${p.rival} is not a rival`);
      assert.ok(r.pages.some((g) => g.key === p.piece),
        `${p.rival} has no page ${p.piece}`);
    }
  });
