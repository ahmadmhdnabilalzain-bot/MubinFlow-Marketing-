// The wire inside `make <order> website-concept`: made once per five of
// the council and filed (a wire already paid for on the same input is
// not paid for again), its verdict recorded on the order.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { runWire, wireConfig } from './concept-wire.mjs';
import { wireCtx } from './concept-wire-ctx.mjs';
import { json } from './make-util.mjs';

/** The wire for this order: `{ cfg, ctx, wire }`; `wire.ok` is false
 * with `faults` when the directions fail the code checks. */
export async function wired(deps, order, run, job, file) {
  const cfg = wireConfig();
  const ctx = wireCtx(order, run, job, cfg.directorLed);
  const fp = crypto.createHash('sha256').update(JSON.stringify([run.picks,
    ctx.vision, cfg.directorLed])).digest('hex');
  if (fs.existsSync(file)) {
    const had = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (had.fingerprint === fp) return { cfg, ctx, wire: had };
  }
  // the bar test's answers are kept beside the wire's own file
  const wire = await runWire({ ...deps, jobsRoot: deps.jobsRoot },
    { ...ctx, keep: path.join(path.dirname(file), 'bar-kept') }, cfg);
  if (wire.ok) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, json({ ...wire, fingerprint: fp }));
  }
  return { cfg, ctx, wire };
}

/** What the order records of the bar test: the verdict of the last
 * round, how many rounds, and whether a lost five was sent back. */
export const barRecordOf = (wire, cfg) => ({ oursWins: wire.oursWins,
  rounds: wire.rounds.length, retried: wire.retried,
  path: cfg.directorLed ? 'director-led' : 'create-edit',
  reasons: wire.rounds.at(-1).reasons, narrow: wire.narrow });
