// The paid whole-site build in one command, through the flow's own port
// and its gates. Without --go nothing is called or written: it lists
// what holds the run. A second run replays every answer that passed and
// pays only for what failed (tools/lib/site-build/work-cache.mjs). With
// --go the steps before the build that are still due (visuals, design)
// run first, each through the same port, as the worker runs them.
//   node --import tsx tools/site-build-run.mjs <order.json> [--go]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import * as flow from './visual-flow.mjs';
import { activeConfig } from './lib/gen-loop-session.mjs';
import { reviewHeld } from './lib/gen-loop-config.mjs';
import { orderIdOf, stepLifted } from './lib/generation-lift.mjs';
import { originOf } from './lib/site-layer-spec.mjs';
import { conceptOf, makersFor } from './lib/website-makers.mjs';
import { allowance, BOUND } from './lib/website-steps.mjs';
import { stateOf } from './lib/website-state.mjs';
import { jobNumberOf, websiteOrderPort }
  from './lib/website-order-port.mjs';
import { preflight } from './lib/site-build/preflight.mjs';

const STEP = 'website-build';
const say = (s) => process.stdout.write(`${s}\n`);

const [given, flag] = process.argv.slice(2);
if (!given) throw new Error('usage: site-build-run.mjs <order.json> [--go]');
const file = path.resolve(given);
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const id = path.basename(path.dirname(file));
const BEFORE = BOUND.slice(0, BOUND.indexOf(STEP));
const at = () => stateOf(JSON.parse(fs.readFileSync(file, 'utf8')),
  file).step;
const due = BEFORE.includes(at());
if (due) say(`note ${at()} runs first`);
const found = preflight({ order, step: due ? STEP : at(),
  allowed: allowance(order, STEP), held: reviewHeld(activeConfig())
    && !stepLifted(activeConfig(), orderIdOf(order, file), STEP),
  concept: conceptOf(order), origin: originOf(order), env: process.env });
for (const h of found.holds) say(`HOLD ${h}`);
for (const n of found.notes) say(`note ${n}`);

if (found.holds.length) process.exitCode = 1;
else if (flag !== '--go') say('ready: run again with --go to build');
else {
  const jobNumber = jobNumberOf(file, id);
  const makers = makersFor({ live: true, arabicLive: true, jobNumber,
    jobsRoot: path.resolve(path.dirname(file), '..') });
  const port = websiteOrderPort(id, { [id]: file }, flow, false, makers);
  /** Runs the due step and the ones after it, to the end of the build.
   * A step that leaves the order where it stood is a stop. */
  const walk = async () => {
    for (let step = at(); BOUND.includes(step); step = at()) {
      const ran = await port.run(id, id, step);
      say(`${step} ${JSON.stringify(ran, null, 1)}`);
      if (!ran.ok) return false;
      if (step === STEP) return true;
      if (at() === step) { say(`STOP ${step} did not move`); return false; }
    }
    say(`STOP the order stands at ${at()}`);
    return false;
  };
  if (!await walk()) process.exitCode = 1;
}
