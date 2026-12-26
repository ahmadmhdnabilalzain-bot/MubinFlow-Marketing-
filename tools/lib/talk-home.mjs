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

/** A road says once where the job of its `talks` list is: { file, job? },
 * or { on: order, job? } where it holds the order and saves it itself.
 * `reason`: the step's own reason, which the held row says after the
 * talk's (the talk itself takes no new field); `data` and `piece`: what a
 * release of the row needs, carried on it. */
export const atHome = (talks, home) => {
  homes.set(talks, home);
  return talks;
};

/** A list no road has placed lies where its caller says its rows go. */
export const atHomeIfNone = (talks, home) => homes.has(talks) ? talks
  : atHome(talks, home);

/** Talk `talk` of `talks` takes the list's home: what its road said
 * stands over the file it happens to be kept in. */
export function fromList(talks, talk) {
  const list = homes.get(talks);
  if (!list) return;
  homes.set(talk, { ...list, job: list.job ?? homes.get(talk)?.job });
}

/** The home of `talk`, or undefined where it is filed nowhere. */
export const homeOf = (talk) => homes.get(talk);
