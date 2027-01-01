// onNewWork (talk-ruling.mjs) for a maker whose work is saved as it is
// made: it is compared with what was ruled on, not with what a run that
// died already saved.
import { LATER } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { ruledText } from './talk-state.mjs';

/** `before()` is what the ruling was made on, `now()` what stands after
 * `make(order, t)`. `make` asks the maker only while the two are alike. */
export function ruledWork({ before, now, make }) {
  let made = false;
  const work = () => {
    if (!made) return before();
    made = false;
    return now();
  };
  const act = onNewWork(work, async (order, t) => {
    const words = await make(order, t);
    made = words !== LATER;
    return words;
  });
  // new work on file that no act has filed is read, on the last try too
  const unread = () => {
    const got = now();
    return Boolean(got) && !alike(before(), got);
  };
  return Object.assign(act, { unread });
}

export const alike = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** `ruledWork` where what was ruled on is filed on the talk, by `save`,
 * before the maker is asked: a run that stops after the new work reads
 * it, and asks the maker for no other. */
export function filedWork({ now, save, make }) {
  const on = (t) => (t.ruledOn?.on === ruledText(t) ? t.ruledOn.was
    : undefined);
  const unread = (t) => on(t) !== undefined && !alike(on(t), now());
  const act = (order, t) => ruledWork({
    before: () => on(t) ?? now(), now,
    make: async () => {
      if (unread(t)) return undefined;
      t.ruledOn = { on: ruledText(t), was: structuredClone(now()) };
      await save(t);
      return make(order, t);
    },
  })(order, t);
  return Object.assign(act, { counted: true, unread });
}
