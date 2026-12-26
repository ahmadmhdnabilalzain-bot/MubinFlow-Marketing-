// The loop's part record: what the review talk needs to go on, filed in
// the job's `talks/` folder with every turn (talks.mjs). A run that dies
// mid-talk takes it up there: no draft or review is made or paid again.
import crypto from 'node:crypto';
import path from 'node:path';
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

/** { had, save(part), done(talks), waiting, kept, rows, job } of one job:
 * `kept` files its rule read, `rows` (its folder) its held rows, in
 * `folder` ({ dir } or { job, root }) or the usage context's; null where
 * there is neither. */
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
    rows: dir, job: folder?.job ?? usageContext().job ?? path.basename(dir),
    done: (talks) => {
      keepJson(file, { done: true, talks });
      waiting.drop();
    } };
}
