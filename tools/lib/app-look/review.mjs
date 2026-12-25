// The creative director's review of made work (the regular review, not
// the bar judge). Only the parts it faults go back to their maker; the
// words of a fault are kept under private/, never in the pushed order.
import { upSeats, agentSeat } from '../talk-seats.mjs';
import { FORM } from '../talk-say.mjs';
import { askJson, askSeat, DIRECTOR } from './seat.mjs';
import { OWNER_BAR } from './brief.mjs';

export const ROUNDS = 2;

const SYSTEM = 'You are the creative director. You look at the pictures '
  + 'you are sent and judge them as a senior product design lead at a '
  + 'large technology company would before release. You judge what is '
  + 'visible. You make no claim of compliance or certification. Answer '
  + 'with one JSON object only.';

/** The seat above director and maker, and each side's word that it has
 * the ruling, on this order's own door and meter. Whoever confirms the
 * work is shown `pictures()`; with none, nothing is confirmed. */
export const lookSeats = (ctx, pictures) => upSeats(async (role, task) => {
  const files = task.includes(FORM.confirm) ? await pictures?.() : [];
  if (!files) throw new Error('talk: no picture to confirm');
  if (task.includes(FORM.confirm) && !files.length) {
    throw new Error('talk: no picture to confirm');
  }
  const { system } = await agentSeat(role);
  return askSeat(ctx, { step: `app-talk-${role}`, role, system, task, files,
    judging: true });
});

/** { id: [fault] } for the parts named; an empty list passes. */
export async function directorReview(ctx, { step, what, ids, files, ask,
  describe }) {
  const out = await askJson(ctx, { step, role: DIRECTOR, judging: true,
    system: SYSTEM, files, task: `${what}\n\n${ask}\n\nThe owner's bar, in `
    + `his words:\n${OWNER_BAR}\n\nName only faults that must be fixed `
    + 'before the owner sees it: each one concrete, with its place. Answer '
    + `{"faults": {${ids.map((i) => `"${i}": ["..."]`).join(', ')}}${describe
      ? ', "shows": {"id": "..."}' : ''}}; an empty list passes that part.` });
  const faults = Object.fromEntries(ids.map((id) => [id,
    (out.faults?.[id] ?? []).map(String)]));
  return describe ? { faults, shows: out.shows ?? {} } : faults;
}

/** The words the opener of `talk` confirmed with. */
export const confirmedBy = (talk) => talk?.turns
  ?.findLast((x) => x.kind === 'confirm' && x.by === talk.asker)?.text;

/** The record's points: what was returned, each closed with the words its
 * opener confirmed with (`words[id]`). A part still faulted after the last
 * round stays open as advice: the owner judges by picking. */
export function pointsOf(returned, left, words) {
  return returned.map((id) => (left.includes(id)
    ? { id, kind: 'advisory', status: 'open', raisedBy: DIRECTOR }
    : { id, kind: 'blocking', status: 'closed', raisedBy: DIRECTOR,
      answer: words[id], closedBy: DIRECTOR }));
}
