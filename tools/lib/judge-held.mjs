// A judge talk of a beat that is held files its row like every held talk:
// a verdict file beside the talk, which the release opens it by.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { holdRuled } from './floor-hold.mjs';
import { jobHome } from './job-home.mjs';

/** `talk` as the judging left it, on the shelf in `dir`: its row where it
 * is held, none where it is not. A "stands" is first put to the two seats
 * of `seats`: a beat has no later command that asks them. */
export function holdJudged({ dir, job, kind, subject }, talk, seats) {
  if (!talk) return undefined;
  const root = process.env.MF_JOBS_ROOT;
  if (!root) throw new Error(`${job}: no jobs folder for its held rows`);
  const orderFile = path.join(jobHome(root, job), 'order.json');
  if (!fs.existsSync(orderFile)) {
    fs.mkdirSync(path.dirname(orderFile), { recursive: true });
    writeAtomic(orderFile, `${JSON.stringify({ jobNumber: job })}\n`);
  }
  const out = path.join(dir, `${subject}.held-verdict.json`);
  fs.mkdirSync(dir, { recursive: true });
  writeAtomic(out, `${JSON.stringify({ jobNumber: job, orderFile, talk },
    null, 1)}\n`);
  return holdRuled({ out, job, kind, subject }, talk, seats);
}
