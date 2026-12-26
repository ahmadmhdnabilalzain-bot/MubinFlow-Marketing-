// Where each talk is filed, so a held one can name its job: whatever reads
// or writes a file that holds talks says so here. It loads nothing else.
import path from 'node:path';

const homes = new WeakMap();

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns);

/** `value`, each talk in it known to be filed at `file`, for the job
 * `job` where the road knows it; a talk keeps the job it was given. */
export function homed(value, file, job) {
  if (!value || typeof value !== 'object') return value;
  if (isTalk(value)) {
    homes.set(value, { file: path.resolve(file),
      job: job ?? homes.get(value)?.job });
  } else for (const v of Object.values(value)) homed(v, file, job);
  return value;
}

/** { file, job? } of `talk`, or undefined where it is filed nowhere. */
export const homeOf = (talk) => homes.get(talk);
