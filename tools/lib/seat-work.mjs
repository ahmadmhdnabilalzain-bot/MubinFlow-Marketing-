// Which paid seat calls are drafting and not judging (LEDGER 4td). The
// judging hold refuses every judge call; a seat doing its own job
// passes only when its step is named in org/seat-work.json. The names
// are the whole list: a step that is not there is held like a judge.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const JUDGE = /judg|score|rank|floor|pair|effects|verdict|picture-fit/i;

export function seatWorkList(root = ROOT) {
  const j = JSON.parse(fs.readFileSync(path.join(root, 'org',
    'seat-work.json'), 'utf8'));
  return Array.isArray(j.allowed) ? j.allowed : [];
}

/** Why a call may not pass the hold as seat work, or null when it may.
 * `work` is the call's own word for what it is doing. */
export function seatWorkProblem(work, step, list = seatWorkList()) {
  if (!work) return 'not named as seat work';
  if (typeof step !== 'string' || JUDGE.test(step)) {
    return `step ${step} is a judge call`;
  }
  const hit = list.find((r) => r.work === work
    && typeof r.stepPrefix === 'string' && step.startsWith(r.stepPrefix));
  return hit ? null : `no ${work} work is named for step ${step}`;
}
