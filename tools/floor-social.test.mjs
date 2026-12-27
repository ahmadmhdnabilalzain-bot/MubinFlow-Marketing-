import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, compare, median, parseScores, POINTS }
  from './lib/floor-social.mjs';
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
    assert.equal(parseScores(`\`\`\`json\n${JSON.stringify(ok)}\n\`\`\``,
      ['A', 'B']).B.type, 6);
    assert.throws(() => parseScores(`x ${JSON.stringify(ok)}`, ['A', 'B']),
      /no scores/);
    const bad = { A: all(5), B: { ...all(6), colour: 11 } };
    assert.throws(() => parseScores(JSON.stringify(bad), ['A', 'B']),
      /B.colour/);
    assert.throws(() => parseScores('no json', ['A']), /no scores/);
  });

test('social floor: the call needs ours, two rivals, a job and an out',
  () => {
    assert.throws(() => parseArgs(['--job', 'j']), /required/);
    assert.throws(() => parseArgs(['--job', 'j', '--subject', 's',
      '--out', 'o', '--business', 'B', '--copy', 'c', '--piece', 'p',
      '--brief', 'b', '--ours', 'a.jpg', '--rivals', 'r.jpg']),
    /two --rivals/);
    const ok = ['--job', 'j', '--subject', 's', '--out', 'o',
      '--ours', 'a.jpg', '--rivals', 'r.jpg', 'q.jpg'];
    assert.throws(() => parseArgs(ok), /--business is required/);
    const more = [...ok, '--business', 'B', '--copy', 'c'];
    assert.throws(() => parseArgs(more), /--piece is required/);
    const full = [...more, '--piece', 'p.json', '--brief', 'b.json'];
    assert.equal(parseArgs(full).rivals.length, 2);
    assert.equal(parseArgs(full).kind, 'post');
    assert.throws(() => parseArgs([...full, '--kind', 'page']),
      /post, story or ad/);
  });

test('social floor: three runs give the median of each point', () => {
  assert.equal(median([3, 9, 5]), 5);
  assert.equal(median([4, 6]), 5);
  const run = (o, r) => ({ ours: all(o), rivals: [all(r)] });
  // one lenient run (9 against 6) cannot carry a family that loses twice
  const v = aggregate([run(9, 6), run(5, 6), run(5, 6)]);
  assert.equal(v.outcome, 'back');
  assert.equal(v.ours.type, 5);
  assert.equal(v.runs, 3);
  // one harsh run (4 against 6) cannot sink one that wins twice
  assert.equal(aggregate([run(4, 6), run(7, 6), run(7, 6)]).outcome,
    'pass');
});
