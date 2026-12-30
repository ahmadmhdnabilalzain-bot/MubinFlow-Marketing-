// The loop's part record: what the review talk needs to go on, filed in
// the job's `talks/` folder with every turn (talks.mjs). A run that dies
// mid-talk takes it up there: no draft or review is made or paid again.
import { changeRows } from './held-rows.mjs';
import { madeTalkId, ownTalks } from './made-talk.mjs';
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
 * `of`, what a maker makes it from that neither says (size, references).
 * A job that names its `place` is told by that and never by the words of
 * its task, which a model may draft anew in each run. */
const madeFrom = (job) => {
  const what = job.place ?? job.task;
  return tag(job.files?.length || job.of
    ? JSON.stringify([what, (job.files ?? [])
      .map((f) => tag(f.bytes ?? String(f))), ...(job.of ? [job.of] : [])])
    : what);
};

/** The finished part, where it was made of the same `of` (the input the
 * file's name does not carry): { record, content, extra }, else null. */
const finished = (kept, of) => (kept?.done && kept.of === of
  ? { ...kept, content: v8.deserialize(Buffer.from(kept.made, 'base64')) }
  : null);

/** A talk kept under the name every piece shared takes its piece's own,
 * on file, and its row with it: read once, nothing bought again. */
function takeOwnName(kept, { job, dir, file, folder }) {
  let old;
  for (const talks of [kept?.talks, kept?.record?.talks]) {
    old = (talks && ownTalks(talks, job)) || old;
  }
  if (!old) return;
  keepJson(file, kept);
  changeRows(path.join(dir, 'order.json'),
    folder?.job ?? usageContext().job ?? path.basename(dir), old,
    (r) => ({ ...r, matter: madeTalkId(job) }));
}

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
  takeOwnName(kept, { job, dir, file, folder });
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

/** `run()`, the one maker of the job at that time: a second run waits,
 * reads what the first filed and buys nothing of its own. With no folder
 * there is no file to lock by. */
export const alone = (part, run) => (part?.lock ? locked(part.lock, run)
  : run());
