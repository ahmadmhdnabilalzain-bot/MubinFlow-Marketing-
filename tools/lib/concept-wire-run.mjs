// The wire inside `make <order> website-concept`: made once per five of
// the council and filed (a wire already paid for on the same input is
// not paid for again), its verdict recorded on the order.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { runWire, wireConfig } from './concept-wire.mjs';
import { briefChain } from './brief-chain.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { jobDir, withUsage } from './usage.mjs';
import { contextParts } from './order-context.mjs';
import { wireCtx } from './concept-wire-ctx.mjs';
import { json } from './make-util.mjs';

/** The strategy and its judge for a website order (5cm). */
async function websiteChain(deps, job, dir, filedAt) {
  const { chainSeats } = await import('./social-chain-seats.mjs');
  return briefChain({ dir, jobDir: filedAt, service: 'website',
    seats: chainSeats(deps.chainAsk ?? claudeAsk),
    // the strategist is handed the strategy's pages (5cm)
    metered: (step, role, fn) => withUsage({ job, step, role,
      service: 'website', root: deps.jobsRoot,
      ...(role === 'marketing-strategist' ? { actions: ['strategy'] }
        : {}) }, fn) });
}

/** The check of one concept before its preview picture (5cm): judged
 * against the order's filed strategy and filed under the job folder,
 * where the media gateway reads it. */
export async function previewChain(deps, order, job, dir) {
  // a test's own writer or picture maker brings its own chain model,
  // never a paid one
  if ((deps.ask || deps.image || deps.previewOne) && !deps.chainAsk) {
    return undefined;
  }
  const chain = await websiteChain(deps, job, dir,
    jobDir(deps.jobsRoot, job));
  await chain.above(contextParts(order).brief, order.sector);
  return (c) => chain.faults(c.id, { headline: c.headline,
    message: c.message }, { hero: c.heroTreatment, layout: c.layout });
}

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
  // a test's own network brings its own chain model, never a paid one
  const chain = deps.ask && !deps.chainAsk ? undefined
    : await websiteChain(deps, job, path.dirname(file));
  const wire = await runWire({ ...deps, jobsRoot: deps.jobsRoot },
    { ...ctx, keep: path.join(path.dirname(file), 'bar-kept'),
      ...(chain ? { chain, sector: order.sector }
        : {}) }, cfg);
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
