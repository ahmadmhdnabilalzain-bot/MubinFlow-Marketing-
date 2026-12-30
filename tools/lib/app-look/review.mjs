// The creative director's review of made work (the regular review, not
// the bar judge). Only the parts it faults go back to their maker; the
// words of a fault are kept under private/, never in the pushed order.
import { heldError } from '../held-row.mjs';
import { heldFor, releasesOf, tellHeld } from '../people-takes.mjs';
import { AGAIN, HONEST, readFaultsById } from '../strict-answer.mjs';
import { agentSeat, NoWords, readingOf, upSeats } from '../talk-seats.mjs';
import { FORM } from '../talk-say.mjs';
import { askRead, readable } from '../unread-ask.mjs';
import { sha } from './order.mjs';
import { askSeat, DIRECTOR } from './seat.mjs';
import { OWNER_BAR } from './brief.mjs';

export const ROUNDS = 2;

const SYSTEM = 'You are the creative director. You look at the pictures '
  + 'you are sent and judge them as a senior product design lead at a '
  + 'large technology company would before release. You judge what is '
  + 'visible. You make no claim of compliance or certification. Answer '
  + 'with one JSON object only.';

/** `ask()`, or the order held: one row tells the Account Manager, and
 * nothing more is bought on the matter until a person releases it. */
async function orHeld(ctx, t, seat, ask) {
  const dir = ctx.jobsRoot;
  const matter = `app-look/${t.id ?? sha(t.question).slice(0, 8)}`;
  const had = heldFor(dir, matter);
  if (had && !releasesOf(dir, matter).length) throw heldError(had);
  try {
    return await ask();
  } catch (e) {
    if (!(e instanceof NoWords)) throw e;
    // a command a person runs: no clock would fire, so the row says so
    throw heldError(tellHeld(dir, matter, `${e.message}. Answer this row, `
      + 'then run it again: node --import tsx '
      + 'tools/app-look.mjs run <order.json>', ctx.order.job, seat));
  }
}

/** The seat above director and maker, and each side's word that it has
 * the ruling, on this order's own door and meter. Whoever confirms the
 * work is shown `pictures()`; with none, nothing is confirmed. */
export function lookSeats(ctx, pictures) {
  const up = upSeats(async (role, task) => {
    const files = task.includes(FORM.confirm) ? await pictures?.() : [];
    if (!files) throw new Error('talk: no picture to confirm');
    if (task.includes(FORM.confirm) && !files.length) {
      throw new Error('talk: no picture to confirm');
    }
    const { system } = await agentSeat(role);
    return askSeat(ctx, { step: `app-talk-${role}`, role, system, task,
      files, check: readingOf(task), judging: true });
  });
  return { ...up,
    reread: (t) => orHeld(ctx, t, t.asker, () => up.reread(t)),
    holds: (t, points) => orHeld(ctx, t, t.asker,
      () => up.holds(t, points)),
    mended: (who, t, points) => orHeld(ctx, t, who,
      () => up.mended(who, t, points)) };
}

/** { id: [fault] } for the parts named; an empty list passes. An answer
 * that does not say so for every part is no verdict (unread-ask.mjs). */
export async function directorReview(ctx, { step, what, ids, files, ask,
  describe }) {
  const read = (answer) => readFaultsById(answer, ids,
    { keys: describe ? ['shows'] : [] });
  const spec = { step, role: DIRECTOR, judging: true, system: SYSTEM, files,
    check: (answer) => { readable(read(answer)); },
    task: `${what}\n\n${ask}\n\nThe owner's bar, in his words:\n${
      OWNER_BAR}\n\nName only faults that must be fixed before the owner `
    + 'sees it: each one concrete, with its place. Answer '
    + `{"faults": {${ids.map((i) => `"${i}": ["..."]`).join(', ')}}${describe
      ? ', "shows": {"id": "..."}' : ''}}; an empty list passes that part. `
    + HONEST };
  const { faults, value } = await askRead({ root: ctx.jobsRoot,
    order: ctx.order.job, matter: `${ctx.order.job}/unread-${step}`,
    seat: DIRECTOR, read, ask: (again) => askSeat(ctx, again
      ? { ...spec, task: `${spec.task}\n\n${AGAIN}` } : spec) });
  return describe ? { faults, shows: value.shows ?? {} } : faults;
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
