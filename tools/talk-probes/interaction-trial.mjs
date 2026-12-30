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
import { step, makes, seesNew, walking }
  from './plant.mjs';

const PLAN = { plan: {}, behaviours: [] };

async function run(score, builds, ruling = upWords, keep = {}) {
  const t = ends();
  const dir = temp(t, 'trial-');
  const frame = path.join(dir, 'f.png');
  fs.writeFileSync(frame, 'x');
  const c = loopConfig();
  // the frames are of the page as built: its own bytes
  const filmed = async (file) => {
    if (walking()) fs.copyFileSync(file, frame);
    return [frame];
  };
  const seen = (q) => seesNew(...q.files.map((f) => f.bytes ?? f.data ?? f));
  const deps = { jobsRoot: dir, film: filmed,
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => ({ costUsd: 0, text: q.files && walking() && seen(q)
      ? '{"score":95,"adjustments":[]}' : q.files ? JSON.stringify({ score,
      adjustments: score >= 90 ? [] : [{ what: 'flat', where: 'press',
        rule: 'idea' }],
      words: 'My verdict on the opening.' }) : ruling(q.task) }) };
  deps.ask = counted(deps.ask);
  // the trial of a real build has its order file: a hold files its row
  const orderFile = path.join(dir, 'order.json');
  if (!fs.existsSync(orderFile)) {
    fs.writeFileSync(orderFile, '{"jobNumber":"INT-p"}');
  }
  const check = trialOf({ jobNumber: 'INT-p', order: {}, file: orderFile },
    deps, PLAN);
  // as the build loop does: the web developer makes each page, told the
  // last faults, and the trial reads it
  let pages = 0;
  const make = counted(async (q) => `<p>page ${pages += 1}${
    makes(q.task)}</p>`);
  const file = path.join(dir, 'build', 'index.html');
  fs.mkdirSync(path.dirname(file));
  const filed = () => read(path.join(dir, 'interaction-trial', 'talks.json'));
  let faults = [];
  let third;
  // once more on the page as it stands: the trial alone
  keep.again = async () => ({ faults: await check(file) });
  for (let n = 0; n < builds; n += 1) {
    fs.writeFileSync(file, await make({ agent: 'web-developer',
      task: `Make the page. ${faults.join('; ')}` }));
    faults = await check(file);
    // the talk as the third build's ruling left it
    if (n === 2) third = filed()[0];
  }
  const talks = filed();
  return { faults, talks, third };
}

export default async function probe() {
  const open = await run(60, 1);
  assert.equal(open.talks[0].state, 'open');
  assert.match(open.faults.join(), /not confirmed/);
  const good = await run(95, 1);
  assert.deepEqual(good.faults, []);
  // three pages bring the ruling; the fourth is a later build's
  const kept = {};
  const never = await step(() => run(60, 4, undefined, kept),
    (n) => n.faults.join('; '), () => kept.again());
  // under the walk the new page may pass
  if (!walking()) assert.match(never.faults.join(), /ruling stops/);
  return { block: talkProblems(open.talks), confirmed: good.talks[0],
    // under the walk: the talk as the last build left it
    third: walking() ? never.talks[0] : never.third };
}
