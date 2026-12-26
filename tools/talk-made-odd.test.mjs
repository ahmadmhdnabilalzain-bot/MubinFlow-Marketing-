// Every seat of the make talk answering oddly for thirty hours: it throws,
// or says nothing, "...", or a verdict that is no true or false. No answer
// without a word moves anything: never delivered, never a third make, one
// held row, and the seat asked on the clock and not on every run.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const START = Date.parse('2026-12-01T08:00:00Z');
const MIN = 60_000;
const made = (c) => String(c.task).includes('--- the made thing ---');
const json = (o) => JSON.stringify(o);
const bent = [{ what: 'the handle is bent', where: 'left', rule: 'bar' }];

const ODD = {
  throws: () => { throw new Error('the call never connected'); },
  empty: () => '',
  dots: () => '...',
  'a string for a flag': () => '{"settled":"false"}',
  prose: () => 'It looks fine to me.',
  'marks for reasons': (c) => json({ adjustments: [], checked: (c.segments
    ?? []).map((s) => ({ segment: s.id, reason: '...' })) }),
};

/** `seat`: the step answered oddly; the manager is reached by a judge
 * who never takes the thing, the second make by one who refuses the first. */
function world(seat, odd, take, stands = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-odd-'));
  const w = { renders: 0, calls: 0, ruled: false };
  const faulty = (c) => made(c);
  const steps = {
    review: (c) => json({ adjustments: faulty(c) ? bent : [], checked:
      c.segments.map((s) => ({ segment: s.id, reason: 'read' })) }),
    adjust: () => json({ outcomes: [{ index: 0, status: 'applied',
      reason: seat === 'ack' ? '' : 'as told' }],
    text: `draft v${w.renders + 2}` }),
    confirm: () => json({ settled: false, words: 'Still bent.' }),
    rule: () => ruled(stands ? 'Use it.' : 'Make it again.', stands),
    have: () => had('I have it.'), ack: () => had('I have it.'),
  };
  const name = seat === 'judging' ? 'review' : seat;
  const over = Object.fromEntries(Object.entries(steps).map(([step, f]) => [
    step, (c) => {
      if (step !== name || (seat === 'judging' && !faulty(c))) return f(c);
      w.calls += 1;
      return odd(c);
    }]));
  const what = job({ kind: 'picture', madeBy: 'web-developer',
    premakeConfig: openGate(), ...(take
      ? { shelf: { dir: path.join(dir, 'shelf'), take } } : {}) });
  w.run = () => generate(what, { config: config(false),
    model: fakeModel(over), folder: { dir, job: 'INT-odd' },
    render: async () => ({ content: `made ${++w.renders}`, model: 'm',
      files: [{ name: 'x.png', bytes: Buffer.from(`x${w.renders}`) }] }) })
    .then(() => 'delivered', () => 'held');
  w.held = () => {
    const file = path.join(dir, 'held.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
      .filter((r) => r.kind === 'held') : [];
  };
  w.rows = () => w.held().map((r) => r.matter);
  return w;
}

for (const seat of ['judging', 'ack', 'confirm', 'rule', 'have']) {
  for (const [how, odd] of Object.entries(ODD)) {
    // prose is a maker's own words: a fair answer, not an odd one
    if (seat === 'ack' && how === 'prose') continue;
    for (const take of [false, true]) {
      test(`${seat}: ${how}${take ? ', shelf that takes' : ''}`,
        async (t) => {
          mock.timers.enable({ apis: ['Date'], now: START });
          t.after(() => mock.timers.reset());
          const w = world(seat, odd, take);
          const ends = new Set();
          for (let m = 0; m <= 30 * 60; m += 10) {
            mock.timers.setTime(START + m * MIN);
            ends.add(await w.run());
          }
          const rows = w.rows();
          t.diagnostic(`paid ${w.renders}; asks ${w.calls}; rows ${
            rows.length}; ${[...ends]}`);
          assert.deepEqual([...ends], ['held']);
          assert.ok(w.renders <= 2);
          assert.deepEqual(rows, ['job-1/made']);
          // eight clock times in thirty hours; a talk's seat may have
          // two more: its round's own asking
          assert.ok(w.calls > 0 && w.calls <= (seat === 'judging' ? 8 : 10),
            `asked ${w.calls} times`);
        });
    }
  }
}

test('a ruling against the thing that nobody confirms holds one row for '
  + 'the Account Manager over three runs', async (t) => {
  mock.timers.enable({ apis: ['Date'], now: START });
  t.after(() => mock.timers.reset());
  const w = world('have', ODD.throws, false, false);
  for (const m of [0, 90, 600]) {
    mock.timers.setTime(START + m * MIN);
    assert.equal(await w.run(), 'held');
  }
  assert.ok(w.calls > 0, 'the side that never confirms was asked');
  assert.deepEqual(w.held().map((r) => [r.to, r.matter]),
    [['account-manager', 'job-1/made']]);
});
