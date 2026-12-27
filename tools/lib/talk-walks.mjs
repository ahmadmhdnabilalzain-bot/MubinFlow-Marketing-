// The walks several test files share, so each file ends well inside a CI
// leg: the files split the cases between them, none left out.
import { planted, rows } from './talk-rows.mjs';
import { yesFault } from './talk-unhad-verdict.mjs';
import { walkFault } from './talk-walk-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN } from './talk-exceptions.mjs';

/** Every second kind, from `n` (0 or 1): the two halves are all of them. */
export const half = (n, all = rows()) => all.filter((_, i) => i % 2 === n);

async function each(queue, lanes, one) {
  await Promise.all(Array.from({ length: lanes }, async () => {
    while (queue.length) await one(queue.shift());
  }));
}

/** The faults of the late yes after `kind` ('stop' or 'late'). */
export async function lateYesFaults(kind) {
  const faults = [];
  await each(rows().filter((id) => !(id in NEVER_GOES_ON)
    && !(id in NO_SECOND_RUN)), 4, async (id) => {
    for (const mode of [`${kind}1`, `${kind}2`]) {
      const why = yesFault(await planted(id, mode), mode);
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  });
  return faults.sort();
}

/** The faults of a release, or the clock alone, on the kinds `ids`. */
export async function releaseFaults(ids) {
  const was = process.env.TALK_CLOCK;
  process.env.TALK_CLOCK = '1';
  const faults = [];
  try {
    await each(ids.flatMap((id) => ['late1', 'late2', 'quiet1']
      .map((mode) => [id, mode])), 3, async ([id, mode]) => {
      const why = walkFault(await planted(id, mode), mode);
      if (why) faults.push(`${id} ${mode}: ${why.slice(0, 80)}`);
    });
  } finally {
    if (was === undefined) delete process.env.TALK_CLOCK;
    else process.env.TALK_CLOCK = was;
  }
  return faults.sort();
}
