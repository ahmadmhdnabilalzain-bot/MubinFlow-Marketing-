// The loop's part record: what the review talk needs to go on, filed in
// the job's `talks/` folder with every turn (talks.mjs). A run that dies
// mid-talk takes it up there: no draft or review is made or paid again.
import crypto from 'node:crypto';
import path from 'node:path';
import { keepJson, readKept } from './talks.mjs';
import { jobDir, usageContext } from './usage.mjs';

const tag = (s) => crypto.createHash('sha256').update(String(s))
  .digest('hex').slice(0, 12);

const dirFor = (folder = {}) => {
  const c = usageContext();
  const at = folder.dir ?? c.dir;
  if (at) return at;
  const root = folder.root ?? c.root, job = folder.job ?? c.job;
  return root && job ? jobDir(root, job) : null;
};

/** { had, save(part), done(talks), kept, rows, job } of one job: `kept`
 * files its rule read, `rows` (its folder) its held rows, in `folder`
 * ({ dir } or { job, root }) or the usage context's; null where neither. */
export function partOf(job, folder) {
  const dir = dirFor(folder);
  if (!dir) return null;
  const name = job.id.replace(/[^\w.-]+/g, '_');
  const file = path.join(dir, 'talks', `loop-${name}-${tag(job.task)}.json`);
  const kept = readKept(file, null);
  return { had: kept?.text === undefined ? null : kept,
    kept: path.join(dir, 'talks', `rules-${name}-${tag(job.task)}`),
    // a job's folder is named by its number
    rows: dir, job: folder?.job ?? usageContext().job ?? path.basename(dir),
    save: (part) => keepJson(file, part),
    done: (talks) => keepJson(file, { done: true, talks }) };
}
