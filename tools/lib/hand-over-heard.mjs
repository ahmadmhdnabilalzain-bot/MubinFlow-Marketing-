// What a hand-over does about a seat that gives no answer, and the row its
// talk has (LEDGER 4rd). A silent, throwing or unreadable answer is one
// unanswered ask, filed on the talk: nothing more is asked until the
// clock's time for it (talk-due). One row a talk that is held, gone once
// the talk is over.
import { rowsOff } from './held-file.mjs';
import { failedTries, held, silentHeld } from './talk-ruling.mjs';
import { wasRuled } from './talk-seats.mjs';
import { unsettled, waits } from './talk-state.mjs';
import { LATER } from './talks.mjs';
import { noteTalk } from './talk-unfinished.mjs';

/** A call that threw: the run goes on for the others and ends with it. */
const broke = (c, who, e) => {
  console.log(`HAND-OVERS ${who}: ${e.message}`);
  c.broke ??= e;
};

/** `who`'s answer to `call()` as `read` takes it; LATER, filed as silence
 * on `t`, where it gave none that can be read. */
export async function heard(c, t, who, call, read = (x) => x) {
  if (silentHeld(t)) return LATER;
  let got;
  try {
    got = read(await call());
  } catch (e) {
    broke(c, who, e);
  }
  if (got !== undefined && String(got) !== '') return got;
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no answer.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await c.save();
  return LATER;
}

/** A call whose own count is kept by the talk (ruling, confirmation): one
 * that throws is one that said nothing. */
export const quietly = (c, who, call) => call().catch((e) => {
  broke(c, who, e);
  return '';
});

const whyOf = (t) => `hand-over: ${t.to} has not met the ruling on talk `
  + `${t.id}: ${failedTries(t)}`;

/** Files the row of each held hand-over of `order` and takes away that of
 * each one over. True where the rows changed. */
export function followRows(order, job) {
  const before = JSON.stringify(order.approvals ?? []);
  const mine = (order.talks ?? [])
    .filter((t) => t.id.startsWith('hand-over/'));
  for (const t of mine.filter(held)) {
    noteTalk(t, { on: order, order: job }, t.id);
    const row = order.approvals.find((r) => r.matter === t.id);
    if (wasRuled(t) && waits(t) && row) row.why = whyOf(t);
  }
  rowsOff(order, mine.filter((t) => !held(t) && !unsettled(t))
    .map((t) => t.id));
  return JSON.stringify(order.approvals ?? []) !== before;
}
