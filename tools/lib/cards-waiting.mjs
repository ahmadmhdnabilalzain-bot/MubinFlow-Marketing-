// A card run held only for a ruling's confirmation is finished on the cards
// it filed: the missing yes is asked, and nothing is written, read or
// scored again.
import { cardSeats } from './cards-talk.mjs';
import { SHOW } from './concept-select.mjs';
import { unsettled } from './talk-state.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { talkProblems } from './talks.mjs';

/** Held for nothing but talks that were ruled and wait. */
function waits(rec) {
  if (rec?.status !== 'held' || !(rec.kept?.length >= SHOW)) return false;
  const open = (rec.talks ?? []).filter(unsettled);
  return open.length > 0 && open.every((t) => t.ruler !== undefined);
}

const ended = (rec) => {
  const why = talkProblems(rec.talks);
  return { ...rec, status: why.length ? 'held' : 'ready', reasons: why,
    shown: why.length ? [] : rec.kept.slice(0, SHOW).map((k) => k.id) };
};

/** The filed run taken up, or null where the cards must be written. */
export async function waitedCards(rec, d) {
  if (!waits(rec)) return null;
  try {
    await unfinished({ talks: rec.talks, order: d.job,
      matter: 'concept-cards', of: () => true, ...cardSeats(d) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
  return ended(rec);
}
