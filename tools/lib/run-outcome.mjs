// What a step's run left behind, for the host that asked for it: the
// flow's own reason for a refusal, and the open held rows
// (lib/held-rows.mjs) where the order is held.
import { AsyncLocalStorage } from 'node:async_hooks';
import { orderRows } from './held-rows.mjs';
import { liftRows, sweepHeld } from './held-sweep.mjs';
import { judgeReads } from './judging-object.mjs';
import { tellHeld } from './people-takes.mjs';
import path from 'node:path';

const said = new AsyncLocalStorage();
let tapped = false;

/** Lines printed inside a run are kept for that run alone. */
function tap() {
  if (tapped) return;
  tapped = true;
  for (const k of ['log', 'error']) {
    const print = console[k];
    console[k] = (...a) => {
      said.getStore()?.push(a.join(' '));
      print.apply(console, a);
    };
  }
}

const held = (rows) => ({ ok: false, code: 'held', message: rows[0].why,
  held: rows.map(({ order, matter, why, at, clock, handUp, to, talk,
    makes, gone }) => (
    { order, matter, why, at, ...(clock && { clock }),
      // what a release does: a talk hears words, a make or file buys
      ...(talk && { talk }), ...(makes && { makes }),
      ...(gone && { gone }),
      ...(handUp && { handUp }),
      ...(to === 'operations-manager' && { to }) })) });

/** `run`'s result, with what the flow said of it. A row still open holds
 * the run, whenever it was filed, so a restart loses none. */
export async function withOutcome(file, run, job, step = 'a step') {
  tap();
  const lines = [];
  let r;
  let thrown;
  let fault;
  const read = [];
  try {
    r = await judgeReads.run(read, () => said.run(lines, run));
  } catch (e) {
    if (e.held) thrown = e.held;
    else fault = e;
  }
  // a judge was read and the step threw: no verdict is silent. One row,
  // which the order's clock wakes
  if (fault && read.length && job) {
    thrown = tellHeld(path.dirname(path.resolve(file)),
      `${job}/unread-judge`,
      `The step ${step} of job ${job} is held: the judge's answer could not `
        + 'be used and nothing passed. Release it and the judge is asked '
        + `again (${fault.message})`, job, 'quality-reviewer',
      undefined, { clock: true });
    fault = undefined;
  }
  // before every outcome no row is left of a file that is back; a step
  // that could not go on has each held talk noted too
  if (r?.ok) liftRows(file, job);
  const marked = r?.ok ? (rows) => rows : sweepHeld(file, job);
  const rows = marked(orderRows(file, job));
  if (thrown && !rows.some((x) => x.matter === thrown.matter)) {
    rows.push(thrown);
  }
  if (rows.length > 0) return held(rows);
  if (fault) throw fault;
  const why = lines.filter((l) => l.startsWith('REFUSED '))
    .map((l) => l.slice('REFUSED '.length));
  return !r.ok && why.length > 0
    ? { ...r, message: `${r.message}: ${why.join('; ')}` } : r;
}
