// The loop's part record: what the review talk needs to go on, filed in
// the job's `talks/` folder with every turn (talks.mjs). A run that dies
// mid-talk takes it up there: no draft or review is made or paid again.
import crypto from 'node:crypto';
import path from 'node:path';
import { keepJson, readKept } from './talks.mjs';
import { jobDir, usageContext } from './usage.mjs';

const tag = (s) => crypto.createHash('sha256').update(String(s))
  .digest('hex').slice(0, 12);

/** { had, save(part), done(talks) } of one job; null outside a job
 * folder, where nothing outlives the run. */
export function partOf(job) {
  const c = usageContext();
  const dir = c.dir ?? (c.root && c.job ? jobDir(c.root, c.job) : null);
  if (!dir) return null;
  const name = job.id.replace(/[^\w.-]+/g, '_');
  const file = path.join(dir, 'talks', `loop-${name}-${tag(job.task)}.json`);
  const kept = readKept(file, null);
  return { had: kept?.text === undefined ? null : kept,
    save: (part) => keepJson(file, part),
    done: (talks) => keepJson(file, { done: true, talks }) };
}
