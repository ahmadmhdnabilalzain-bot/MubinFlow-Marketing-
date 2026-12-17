import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare, parseScores, POINTS } from './lib/floor-social.mjs';
import { parseArgs } from './floor-social.mjs';

const all = (n) => Object.fromEntries(POINTS.map((p) => [p, n]));

test('social floor: ours passes only at or above the best rival', () => {
  assert.equal(compare(all(7), [all(7), all(6)]).outcome, 'pass');
  const v = compare({ ...all(8), originality: 5 }, [all(7), all(6)]);
  assert.equal(v.outcome, 'back');
  assert.deepEqual(v.falls, [{ criterion: 'originality', ours: 5,
    floor: 7 }]);
});

test('social floor: a score that is missing or out of range is refused',
  () => {
    const ok = { A: all(5), B: all(6) };
    assert.equal(parseScores(`x ${JSON.stringify(ok)}`, ['A', 'B']).B
      .type, 6);
    const bad = { A: all(5), B: { ...all(6), colour: 11 } };
    assert.throws(() => parseScores(JSON.stringify(bad), ['A', 'B']),
      /B.colour/);
    assert.throws(() => parseScores('no json', ['A']), /no scores/);
  });

test('social floor: the call needs ours, two rivals, a job and an out',
  () => {
    assert.throws(() => parseArgs(['--job', 'j']), /required/);
    assert.throws(() => parseArgs(['--job', 'j', '--subject', 's',
      '--out', 'o', '--ours', 'a.jpg', '--rivals', 'r.jpg']),
    /two --rivals/);
    assert.equal(parseArgs(['--job', 'j', '--subject', 's', '--out', 'o',
      '--ours', 'a.jpg', '--rivals', 'r.jpg', 'q.jpg']).rivals.length, 2);
  });
