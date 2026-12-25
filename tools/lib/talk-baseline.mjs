// onNewWork (talk-ruling.mjs) for a maker whose work is saved as it is
// made: it is compared with what was ruled on, not with what a run that
// died already saved.
import { LATER } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';

/** `before()` is what the ruling was made on, `now()` what stands after
 * `make(order, t)`. `make` asks the maker only while the two are alike. */
export function ruledWork({ before, now, make }) {
  let made = false;
  const work = () => {
    if (!made) return before();
    made = false;
    return now();
  };
  return onNewWork(work, async (order, t) => {
    const words = await make(order, t);
    made = words !== LATER;
    return words;
  });
}

export const alike = (a, b) => JSON.stringify(a) === JSON.stringify(b);
