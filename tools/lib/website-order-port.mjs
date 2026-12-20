// The website-order job's port over the flow's own records and
// functions (packages/worker-service WebsiteOrderPorts). State comes
// from `nextStep` and the order file; a step is run by calling the
// flow's `main` in this process (no shell, no copy of its logic). Paid
// steps ask the order's spend rule. `dry: true` runs nothing at all.
import fs from 'node:fs';
import path from 'node:path';
import { stateOf } from './website-state.mjs';
import { allowance, BOUND, runBound } from './website-steps.mjs';
import { takeLockedPick } from './pick-lock.mjs';
import { takeAdjustments } from './concept-adjust-bridge.mjs';

export { stateOf };
/** The job number a model call is metered under: the order's own, else
 * the internal job folder that sits beside the order's folder. */
export function jobNumberOf(file, id) {
  const o = readJson(file);
  if (o.jobNumber) return o.jobNumber;
  const jobs = path.resolve(path.dirname(file), '..', '..');
  const inner = `INT-${id}`;
  return fs.existsSync(path.join(path.dirname(file), 'internal', inner))
    || fs.existsSync(path.join(jobs, 'internal', inner)) ? inner : id;
}
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const ARGV = {
  'council-record': (f) => ['council', f],
  'website-concept': (f, n) => ['make', f, 'website-concept',
    '--job-number', n],
  'concept-preview': (f, n) => ['make', f, 'concept-preview',
    '--job-number', n],
};

/** The port over one order file per id (`files`: id -> path). */
export function websiteOrderPort(client, files, flow, dry = false,
  makers = {}, picks = null) {
  /** The client's pick joins the order at its lock, never before
   * (LEDGER 4rn): the time it locks while it waits, else null. */
  const lockPick = async (c, id) => {
    if (!picks) return null;
    const rec = await picks.read(c, jobNumberOf(files[id], id));
    const r = takeLockedPick(files[id], rec, picks.now());
    return r.status === 'waiting' ? r.until : null;
  };
  /** The client's agreed concept adjustments join the order through
   * `amend` (LEDGER 4rq); after the lock only the picked concept's. */
  const takeAdjusts = async (c, id) => {
    if (!picks?.adjustments) return;
    const list = await picks.adjustments(c, jobNumberOf(files[id], id));
    const locked = readJson(files[id]).picks?.[0]?.pick ?? null;
    await takeAdjustments(files[id], list, locked);
  };
  return {
    orders: async () => Object.keys(files),
    state: async (c, id) => {
      const waiting = await lockPick(c, id);
      await takeAdjusts(c, id);
      return waiting ? { step: 'pick-lock', until: waiting }
        : stateOf(readJson(files[id]));
    },
    maySpend: async (c, id, step) => allowance(readJson(files[id]), step),
    run: async (c, id, step) => {
      if (dry) return { ok: true, note: `dry: ${step} not run` };
      const jobNumber = jobNumberOf(files[id], id);
      if (BOUND.includes(step)) return runBound(step, { file: files[id],
        flow, makers, jobNumber });
      const argv = ARGV[step]?.(files[id], jobNumber);
      if (!argv) return { ok: false, code: 'failed',
        message: `no flow function is bound to ${step}` };
      process.exitCode = 0;
      await flow.main(argv);
      return process.exitCode ? { ok: false, code: 'failed',
        message: `${step} was refused by the flow` } : { ok: true };
    },
  };
}
