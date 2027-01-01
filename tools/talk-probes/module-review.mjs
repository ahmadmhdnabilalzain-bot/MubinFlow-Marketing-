// Runs the real module step for the module-review channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loopConfig } from '../lib/gen-loop-config.mjs';
import { checkWithModules } from '../lib/own-module-step.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, upWords } from './version-kit.mjs';
import { makes, PASSED, seesNew, step }
  from './plant.mjs';
import { died } from './shelf.mjs';

const CODE = "export default function mount() { document.title = 'x'; }";
const PLAN = { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] };

async function run(review) {
  const t = ends();
  const dir = temp(t, 'mod-');
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const c = loopConfig();
  const deps = { catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => ({ costUsd: 0, text: q.step !== 'review'
      ? JSON.stringify({ code: CODE.replace("'x'", `'x${makes(q)}'`),
        words: 'I changed what was asked.' })
      : seesNew(q) && `${q.system}${q.task}`.includes('"settled"')
        ? PASSED : q.actions ? review(q) : upWords(q.task) }) };
  deps.ask = counted(deps.ask);
  const again = async () => {
    try {
      return { faults: await checkWithModules({ jobNumber: 'INT-p',
        order: {} }, deps, PLAN, file, dir) };
    } catch (e) { return { faults: [e.message] }; }
  };
  const { faults } = await again();
  const f = path.join(dir, 'module-talks.json');
  const talks = fs.existsSync(f) ? read(f) : [];
  return { faults, talks, again, dir };
}
const score = (n) => () => JSON.stringify({ score: n, adjustments: n >= 90
  ? [] : [{ what: 'sharper', where: 'lamp', rule: 'contrast' }],
  words: 'My verdict on the module.' });

export default async function probe() {
  // the reviewer's run gives nothing after its first fault: left open
  let n = 0;
  const lost = await run(() => {
    n += 1;
    if (n > 1) throw new Error('the reviewer run failed');
    return score(60)();
  });
  assert.match(lost.faults.join(), /reviewer run failed/);
  died(lost.dir);
  const good = await run(score(95));
  assert.deepEqual(good.faults, []);
  let kept;
  const never = await step(async () => (kept = await run(
    (q) => score(seesNew(q) ? 95 : 60)())),
    (n) => n.faults.join('; '), () => kept.again());
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
