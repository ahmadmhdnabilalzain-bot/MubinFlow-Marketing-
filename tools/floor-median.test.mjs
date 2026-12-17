import test from 'node:test';
import assert from 'node:assert/strict';
import { medianCriteria, medianRun } from './lib/floor-median.mjs';

const run = (o, t, b) => ({ oursOverall: o, ours: { type: t },
  summary: { ours: { aesthetics: t }, best: { aesthetics: b } } });

test('the median run is a real run, the middle by overall', () => {
  const r = medianRun([run(6, 6, 9), run(5, 5, 9), run(7, 7, 8)]);
  assert.equal(r.oursOverall, 6);
});
test('even counts keep the lower middle run', () => {
  assert.equal(medianRun([run(4, 4, 9), run(6, 6, 9)]).oursOverall, 4);
});
test('medians are taken per criterion', () => {
  const m = medianCriteria([run(6, 6, 9), run(5, 5, 8), run(7, 9, 7)]);
  assert.equal(m.ours.type, 6);
  assert.equal(m.summaryBest.aesthetics, 8);
  assert.equal(m.overall, 6);
});
test('a noisy outlier does not move the median', () => {
  const m = medianCriteria([run(5.5, 5, 9), run(5.7, 5, 9), run(9, 9, 9)]);
  assert.equal(m.overall, 5.7);
});
