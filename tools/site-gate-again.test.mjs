// One sentence that stands no longer holds the thirty that passed: it is
// corrected and read again by the whole gate, and never waved through.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gatedAgain, standingOf } from './lib/site-gate-again.mjs';

const LINES = ['a', 'b', 'c'].map((id) => ({ id, ar: `نص ${id}` }));
const FIX = 'نص مصحح';
const fault = { line: 'b', fault: 'reads wrong', fix: FIX };

/** A gate that holds the first call for `b`, then answers `then`. */
function gate(bothRead, then) {
  const calls = [];
  return { calls, ask: async (lines) => {
    calls.push(lines);
    return calls.length === 1 ? { approved: false, lines,
      heldBecause: 'stands', standing: { faults: [fault], bothRead } }
      : then(lines);
  } };
}
const passes = (lines) => ({ approved: true, lines });

test('only the standing line is read again, corrected', async () => {
  const g = gate(true, passes);
  const r = await gatedAgain(g.ask, LINES, 's', {});
  assert.deepEqual(g.calls[1], [{ id: 'b', ar: FIX }]);
  assert.equal(r.approved, true);
  assert.deepEqual(r.lines.map((l) => l.ar), ['نص a', FIX, 'نص c']);
});

test('lines the second reader never read are all read again', async () => {
  const g = gate(false, passes);
  await gatedAgain(g.ask, LINES, 's', {});
  assert.equal(g.calls[1].length, 3);
});

test('a line that stands twice is held, after one more gate', async () => {
  const g = gate(true, (lines) => ({ approved: false, lines,
    heldBecause: 'stands again', standing: { faults: [fault],
      bothRead: true } }));
  const r = await gatedAgain(g.ask, LINES, 's', {});
  assert.equal(r.approved, false);
  assert.equal(g.calls.length, 2);
});

test('a gate held for another reason is not asked again', async () => {
  let n = 0;
  const r = await gatedAgain(async (lines) => { n += 1;
    return { approved: false, lines, heldBecause: 'no checker' }; },
  LINES, 's', {});
  assert.deepEqual([r.approved, n], [false, 1]);
});

test('what stands is read from the last round of the record', () => {
  const pass = { verdict: 'pass', faults: [] };
  assert.deepEqual(standingOf({ rounds: [{ reviews: [{ faults: [
    { line: 'a', fault: 'x' }] }] }, { reviews: [pass, { faults:
      [fault] }] }] }), { faults: [{ line: 'b', fix: FIX }],
    bothRead: true });
  assert.deepEqual(standingOf({ rounds: [{ reviews: [] }] }),
    { faults: [], bothRead: false });
});

test('a stop before the second gate never buys the first again',
  async () => {
    let held = null;
    const kept = { read: () => held, write: (v) => { held = v; },
      drop: () => { held = null; } };
    let down = true;
    const g = gate(true, (lines) => {
      if (down) throw new Error('the gate did not answer');
      return passes(lines);
    });
    await assert.rejects(gatedAgain(g.ask, LINES, 's', {}, kept), /not/);
    down = false;
    const r = await gatedAgain(g.ask, LINES, 's', {}, kept);
    assert.equal(r.approved, true);
    // the whole text once, then the standing line twice
    assert.deepEqual(g.calls.map((c) => c.length), [3, 1, 1]);
    assert.equal(held, null);
  });
