// Runs the real trial check for the interaction-trial channel; the film
// of the page is a stand-in, the director's words are a seat's.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loopConfig } from '../lib/gen-loop-config.mjs';
import { trialOf } from '../lib/interaction-trial.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, upWords } from './version-kit.mjs';

const PLAN = { plan: {}, behaviours: [] };

async function run(score, builds, ruling = upWords) {
  const t = ends();
  const dir = temp(t, 'trial-');
  const frame = path.join(dir, 'f.png');
  fs.writeFileSync(frame, 'x');
  const c = loopConfig();
  const deps = { jobsRoot: dir, film: async () => [frame],
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => ({ costUsd: 0, text: q.files ? JSON.stringify({ score,
      adjustments: score >= 90 ? [] : [{ what: 'flat', where: 'press',
        rule: 'idea' }] }) : ruling(q.task) }) };
  deps.ask = counted(deps.ask);
  const check = trialOf({ jobNumber: 'INT-p', order: {} }, deps, PLAN);
  let faults;
  for (let n = 0; n < builds; n += 1) {
    faults = await check(path.join(dir, 'build', 'index.html'));
  }
  const talks = read(path.join(dir, 'interaction-trial', 'talks.json'));
  t.done();
  return { faults, talks };
}

export default async function probe() {
  const open = await run(60, 1);
  assert.equal(open.talks[0].state, 'open');
  assert.match(open.faults.join(), /not confirmed/);
  const good = await run(95, 1);
  assert.deepEqual(good.faults, []);
  const never = await run(60, 3);
  assert.match(never.faults.join(), /ruling stops/);
  return { block: talkProblems(open.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
