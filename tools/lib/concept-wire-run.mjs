// The wire inside `make <order> website-concept`: made once per five of
// the council and filed (a wire already paid for on the same input is
// not paid for again), its verdict recorded on the order.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { editTools, runWire, wireConfig } from './concept-wire.mjs';
import { takeEdit } from './concept-edit-talk.mjs';
import { talksAt } from './talk-seats.mjs';
import { waitingAt } from './waiting-work.mjs';
import { wireCtx } from './concept-wire-ctx.mjs';
import { json } from './make-util.mjs';

/** The wire for this order: `{ cfg, ctx, wire }`; `wire.ok` is false
 * with `faults` when the directions fail the code checks. */
export async function wired(deps, order, run, job, file) {
  const cfg = wireConfig();
  const ctx = wireCtx(order, run, job, cfg.directorLed);
  const fp = crypto.createHash('sha256').update(JSON.stringify([run.picks,
    ctx.vision, cfg.directorLed])).digest('hex');
  // the signed brief the five were made from; a file from before this
  // was recorded is taken as it is
  const brief = crypto.createHash('sha256').update(String(ctx.brief))
    .digest('hex').slice(0, 12);
  const talks = talksAt(file.replace(/(\.json)?$/, '-talks.json'));
  if (fs.existsSync(file)) {
    const had = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (had.fingerprint === fp && (had.brief ?? brief) === brief) {
      if (!had.talks && !cfg.directorLed) await readOld(deps, ctx, had,
        talks, file);
      return { cfg, ctx, wire: had };
    }
  }
  // the five wait beside the talks until both have confirmed them
  talks.dir = path.dirname(file);
  talks.waiting = waitingAt(file.replace(/(\.json)?$/,
    `-waiting-${fp.slice(0, 12)}-${brief}.json`));
  // the bar test's answers are kept beside the wire's own file
  const wire = await runWire({ ...deps, jobsRoot: deps.jobsRoot },
    { ...ctx, keep: path.join(path.dirname(file), 'bar-kept') }, cfg,
    talks);
  if (wire.ok) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, json({ ...wire, fingerprint: fp, brief }));
  }
  return { cfg, ctx, wire };
}

/** A five filed with no talk of its edit is not taken as it is: the
 * director reads it now, and the file keeps the talk. */
async function readOld(deps, ctx, had, talks, file) {
  const redo = async () => {
    throw new Error('the director did not take the filed five: remove '
      + `${path.basename(file)} to make it again`);
  };
  had.directions = await takeEdit(ctx.job, null, had.directions, talks,
    editTools(deps, ctx, redo, () => {}));
  had.talks = talks.talks;
  fs.writeFileSync(file, json(had));
}

/** What the order records of the bar test: the verdict of the last
 * round, how many rounds, and whether a lost five was sent back. */
export const barRecordOf = (wire, cfg) => ({ oursWins: wire.oursWins,
  rounds: wire.rounds.length, retried: wire.retried,
  path: cfg.directorLed ? 'director-led' : 'create-edit',
  reasons: wire.rounds.at(-1).reasons, narrow: wire.narrow });
