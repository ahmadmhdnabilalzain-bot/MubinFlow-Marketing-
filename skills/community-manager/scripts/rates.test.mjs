import test from 'node:test';
import assert from 'node:assert/strict';
import { cover, project, sample, range, run } from './rates.mjs';

test('cover: six half-days, 7 to 9 events', () => {
  const r = cover({ dayHours: [4, 4, 4, 4, 4, 4, 0], events: [7, 9] });
  assert.equal(r.off, 144);
  assert.deepEqual(r.expected, [6, 8]);
});

test('cover: no hours on duty, seats round up', () => {
  const r = cover({ dayHours: [0, 0, 0, 0, 0, 0, 0], events: [5, 5],
    handling: 41 });
  assert.equal(r.offShare, 1);
  assert.deepEqual(r.expected, [5, 5]);
  assert.equal(r.seats, 2);
});

test('project: rate times hours, and no negatives', () => {
  assert.equal(project({ rate: 14, hours: 9 }).expected, 126);
  assert.equal(project({ rate: 0.5, hours: 3 }).expected, 2);
  assert.throws(() => project({ rate: -1, hours: 2 }));
});

test('sample: 9 in 60 is 15 per cent', () => {
  const r = sample({ hit: 9, of: 60, volume: 600 });
  assert.equal(r.share, 0.15);
  assert.equal(r.estimate, 90);
  assert.ok(r.estimateRange[0] < 90 && r.estimateRange[1] > 90);
});

test('sample: none found still gives an upper bound', () => {
  const r = sample({ hit: 0, of: 40, volume: 600 });
  assert.equal(r.estimate, 0);
  assert.equal(r.estimateRange[0], 0);
  assert.ok(r.estimateRange[1] > 0);
  assert.throws(() => sample({ hit: 5, of: 3, volume: 10 }));
});

test('range and run parse the command line', () => {
  assert.deepEqual(range('7-9'), [7, 9]);
  assert.deepEqual(range('5'), [5, 5]);
  const r = run('project', ['--rate', '10', '--hours', '2']);
  assert.equal(r.expected, 20);
});
