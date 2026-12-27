// Studies-choice on the server's road (website-build-maker's opening
// receipt): the manager's "stands" with one of the two seats silent.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';
import { LATE, silent, SILENCES, walkClock } from './lib/stands-clock.mjs';

const JOB = 'INT-p';

function world(mode) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'st-'));
  process.env.MF_JOBS_ROOT = root;
  const dir = path.join(root, JOB);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  let lists = 0;
  let second = 0;
  let answers = false;
  const ask = async ({ task }) => {
    const mark = lifting(task, 'mood');
    if (mark) {
      lists += 1;
      // the reviewer's own list is in; the second seat is the silent one
      if (task.startsWith('Below is a review you wrote')) {
        return { text: mark, costUsd: 0 };
      }
      second += 1;
      return { text: answers ? mark : silent(mode), costUsd: 0 };
    }
    let text = had('I have the ruling.');
    if (task.includes('did not agree')) text = ruled('Keep it as it is.');
    else if (task.includes('You are about to build')) {
      text = '{"settled":false,"words":"Which moment comes first?"}';
    } else if (task.includes('cannot yet build')) text = 'The first one.';
    return { text, costUsd: 0 };
  };
  const step = async () => {
    const got = await openingReceipt({ jobNumber: JOB, order: {}, file },
      { ask, jobsRoot: root }, { actions: ['website-studies'],
        material: 'the concept and moments' });
    return { goesOn: got.refusal === undefined };
  };
  let makes = 0;
  return { file, job: JOB, seats: judgeSeats({ job: JOB, ask }),
    step: async () => {
      const out = await step();
      if (out.goesOn) makes += 1;
      return out;
    },
    asked: () => second, lists: () => lists, makes: () => makes,
    late: () => { answers = true; } };
}

test('studies-choice, a person answers the row on day 3', async (t) => {
  t.mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-01T06:00:00Z') });
  const road = world('empty');
  await road.step();
  const seen = await walkClock(t, road, road.late, 'Ask the seat again.');
  assert.ok(seen.slice(5).some((s) => s.goesOn), 'the step never goes on');
});

for (const mode of SILENCES) {
  for (const late of [false, true]) {
    test(`studies-choice, seat ${mode}${late ? `, answers ${LATE}` : ''}`,
      async (t) => {
        t.mock.timers.enable({ apis: ['Date'],
          now: Date.parse('2026-12-01T06:00:00Z') });
        const road = world(mode);
        await road.step();
        assert.ok(road.lists() > 0, 'no "stands" reached the two seats');
        const seen = await walkClock(t, road, late ? road.late : undefined);
        const held = late ? seen.slice(0, 5) : seen;
        for (const s of held) assert.equal(s.rows, 1, `${s.moment}: rows`);
        if (late) {
          const after = seen.slice(5);
          assert.ok(after.some((s) => s.goesOn), 'the step never goes on');
          assert.equal(after.at(-1).rows, 0);
        }
      });
  }
}
