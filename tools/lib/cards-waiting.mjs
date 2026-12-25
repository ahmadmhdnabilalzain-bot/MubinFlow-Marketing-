// A card run held only for a ruling's confirmation is finished on the cards
// it filed: the missing yes is asked, and nothing is written, read or
// scored again. A card the ruling went against is then reworked once.
import { reworkRuled } from './cards-review.mjs';
import { cardSeats } from './cards-talk.mjs';
import { KEEP, SHOW } from './concept-select.mjs';
import { unsettled } from './talk-state.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { talkProblems } from './talks.mjs';

/** Held for nothing but talks that were ruled and wait. */
function waits(rec) {
  if (rec?.status !== 'held') return false;
  const open = (rec.talks ?? []).filter(unsettled);
  return open.length > 0 && open.every((t) => t.ruler !== undefined);
}

/** Dropped cards whose ruling still waits to be carried out. */
const due = (rec, job) => rec.judgeDropped.filter((x) => rec.talks.some(
  (t) => t.id === `${job}/card-${x.id}` && t.stands === false && !t.acted));

/** `rec` with the reworked cards back where they now pass. */
async function reworked(order, rec, d, filled) {
  const cards = due(rec, d.job);
  if (!cards.length) return rec;
  const ids = new Set(cards.map((x) => x.id));
  const out = await reworkRuled(order, cards, d, rec);
  return { ...rec, judgeDropped: [...rec.judgeDropped
    .filter((x) => !ids.has(x.id)), ...out.dropped],
  kept: [...rec.kept, ...out.kept.map(filled)]
    .sort((a, b) => b.total - a.total).slice(0, KEEP) };
}

const ended = (rec) => {
  const short = rec.kept.length < SHOW ? [`${rec.kept.length} cards `
    + `stand; ${SHOW} are needed`] : [];
  const why = [...talkProblems(rec.talks), ...short];
  return { ...rec, status: why.length ? 'held' : 'ready', reasons: why,
    shown: why.length ? [] : rec.kept.slice(0, SHOW).map((k) => k.id) };
};

/** The filed run taken up, or null where the cards must be written.
 * `filled(card)` is the run's own shape of a kept card. */
export async function waitedCards(order, rec, d, filled) {
  if (!waits(rec)) return null;
  try {
    await unfinished({ talks: rec.talks, order: d.job,
      matter: 'concept-cards', of: () => true, ...cardSeats(d) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return ended(rec);
  }
  return ended(await reworked(order, rec, d, filled));
}
