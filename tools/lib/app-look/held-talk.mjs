// A talk about the app's look goes on only by the shared rule: confirmed,
// and no ruling says no. Else its one held row is filed and nothing closes.
import { TalkHeld } from '../talk-seat.mjs';
import { goesOn } from '../talk-state.mjs';
import { unfinished } from '../talk-unfinished.mjs';
import { talkProblems } from '../talks.mjs';

const under = (matter) => (t) => t.id === matter
  || ['#', '/'].some((s) => t.id.startsWith(`${matter}${s}`));
const latest = (talks, matter) => talks.filter(under(matter)).at(-1);

/** The matter's talk that may not go on, or undefined. Nothing new opens
 * on the matter beside it: `id` is the one its talk continues under. */
export function owedOn(talks, matter) {
  const t = latest(talks, matter);
  return t && !goesOn(t)
    ? { id: t.id.replace(/#\d+$/, ''), question: t.question } : undefined;
}

/** The matter's talk is asked for the confirmation it still misses, and
 * its held row filed or taken away: TalkHeld while it holds. `row` names
 * the order file and job of that row. */
export const asked = ({ matter, talks, save, up, row }) => row
  && unfinished({ talks, save, ...row, matter, of: under(matter),
    rule: up.rule, have: up.have, lift: up.lift });

/** The mended talk `talk`; TalkHeld where the work may not go on, whatever
 * the mend itself did. */
export async function passed(o, { id }) {
  await asked(o);
  // the ask may have closed it: read it as it is on file now
  const t = o.talks.findLast((x) => x.id === id);
  if (goesOn(t)) return t;
  throw new TalkHeld(t, talkProblems([t])[0]
    ?? `talk ${t.id}: the ruling says no`);
}
