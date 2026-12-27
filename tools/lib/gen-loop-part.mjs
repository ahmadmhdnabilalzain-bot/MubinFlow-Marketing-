// The loop's part record: what the review talk needs to go on, filed in
// the job's `talks/` folder with every turn (talks.mjs). A run that dies
// mid-talk takes it up there: no draft or review is made or paid again.
import crypto from 'node:crypto';
import path from 'node:path';
import v8 from 'node:v8';
import { locked } from './gen-loop-lock.mjs';
import { keepJson, readKept } from './talks.mjs';
import { jobDir, usageContext } from './usage.mjs';
import { waitingAt } from './waiting-work.mjs';

const tag = (s) => crypto.createHash('sha256')
  .update(Buffer.isBuffer(s) ? s : String(s))
  .digest('hex').slice(0, 12);

const dirFor = (folder = {}) => {
  const c = usageContext();
  const at = folder.dir ?? c.dir;
  if (at) return at;
  const root = folder.root ?? c.root, job = folder.job ?? c.job;
  return root && job ? jobDir(root, job) : null;
};

/** Where a held row of this loop lies, for the shared helper: the job's
 * folder, however it was named; with none, the record itself. */
export function rowsFor(ctx) {
  const { folder } = ctx.ports;
  const dir = dirFor(folder);
  return { order: folder?.job ?? usageContext().job ?? ctx.job.id,
    ...(dir ? { dir } : { on: ctx.record }) };
}

/** What the job is made from: its task, its reference files' bytes, and
 * `of`, what a maker makes it from that neither says (size, references);
 * and the place and take it is for, where its caller counts takes. */
const madeFrom = (job) => tag(job.files?.length || job.of || job.place
  ? JSON.stringify([job.task, (job.files ?? [])
    .map((f) => tag(f.bytes ?? String(f))), ...(job.of ? [job.of] : []),
  ...(job.place ? [job.place] : [])]) : job.task);

/** The finished part, where it was made of the same `of` (the input the
 * file's name does not carry): { record, content, extra }, else null. */
const finished = (kept, of) => (kept?.done && kept.of === of
  ? { ...kept, content: v8.deserialize(Buffer.from(kept.made, 'base64')) }
  : null);

/** { had, save(part), done(talks, made), finished(of), waiting, kept, rows,
 * job } of one job: `kept` files its rule read, `rows` (its folder) its
 * held rows, in `folder` ({ dir } or { job, root }) or the usage context's;
 * null where there is neither. */
export function partOf(job, folder) {
  const dir = dirFor(folder);
  if (!dir) return null;
  const name = job.id.replace(/[^\w.-]+/g, '_');
  const file = path.join(dir, 'talks', `loop-${name}-${madeFrom(job)}.json`);
  const kept = readKept(file, null);
  const waiting = waitingAt(file.replace(/\.json$/, '-waiting.json'));
  return { had: kept?.text === undefined ? null : kept,
    save: (part) => keepJson(file, part), waiting,
    kept: path.join(dir, 'talks', `rules-${name}-${tag(job.task)}`),
    // a job's folder is named by its number
    lock: file.replace(/\.json$/, '.lock'),
    rows: dir, job: folder?.job ?? usageContext().job ?? path.basename(dir),
    finished: (of) => finished(kept, of),
    done: (talks, { content, ...made } = {}) => {
      keepJson(file, { done: true, talks, ...made,
        ...(content === undefined ? {}
          : { made: v8.serialize(content).toString('base64') }) });
      waiting.drop();
    } };
}

/** `run()`, alone once a release is on the job's talk: two runs at once
 * buy the one take it gives, never two. Casting candidates, which ask
 * the same words on purpose, are not held up. */
export function alone(part, run) {
  const released = part?.had?.record.talks
    ?.some((t) => t.turns.some((x) => x.released));
  return released ? locked(part.lock, run) : run();
}
