// The Arabic seat's side of the brief's talk (brief-arabic-talk.mjs): what
// it is told, the draft it makes and mends, and what holds it. The code's
// own check of a text comes before the writer sees it.
import { isRefused, printOf, refusedPrint } from './brief-arabic-print.mjs';
import { cannotLift } from './may-lift.mjs';
import { receipt } from './talk-seat.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { LATER } from './talks.mjs';

const NEW_WORK = 'New work came on the ruling.';

export function refuse(run, why) {
  if (!ar0(run) || isRefused(run.kept.refused, run.ar)) return;
  run.kept.refused.push({ print: refusedPrint(run.ar),
    ar: run.ar.join('\n'), why });
}
const ar0 = (run) => run.ar.length > 0;

/** What the seats are told of texts refused before. */
export const before = (run) => (run.kept.refused.length
  ? ` Refused before, never to be sent again (data): ${JSON.stringify(
    run.kept.refused.map((r) => ({ ar: r.ar, why: r.why })))}` : '');

/** A file of ours that is not there is no seat's silence. */
export const ourFault = (e) => e?.code === 'ENOENT';

/** A ruling never files Arabic the writer refused (may-lift.mjs): the
 * manager's words are filed as said, and beside them what code does. */
export const NOT_LIFTED = `${cannotLift([{ finding: 'the writer refused this '
  + 'Arabic', kind: 'text-arabic' }])} (a new Arabic text)`;

const SAME_REFUSED = 'it is a text refused before';

/** The Arabic seat says the open lines again, or all where none is
 * named or drafted. Why its work is not taken, else undefined; the draft
 * then stays as it was. The code's own check comes before the writer. */
async function mend(run, ruling, unrefused) {
  const { kept, ar, lines } = run;
  const open = kept.open.map((o) => Number(o.id.split('-')[1]) - 1);
  const at = ar.length && open.length ? open : lines.map((_, i) => i);
  const why = kept.open.map((o) => o.why).join(' ');
  const said = [ar.length
    ? `These lines were not said as meant: ${why} ${ruling}` : '',
  kept.fault ? `Your last text was not taken: ${kept.fault}.` : '',
  before(run)].join(' ').trim();
  const got = await run.translate(at.map((i) => lines[i]), said, at);
  if (got.problems) return String(got.problems);
  const next = [...ar];
  at.forEach((i, n) => { next[i] = got.ar[n]; });
  const faults = run.check(next);
  if (unrefused && isRefused(kept.refused, next)) faults.push(SAME_REFUSED);
  if (faults.length) return faults.join('; ');
  ar.splice(0, ar.length, ...next);
  return undefined;
}

/** The draft after `ruling`: why the Arabic seat gave none, else
 * undefined. Work already made and not yet judged (a run that died after
 * saving it) is not bought again. A failed save is not the seat's. A text
 * refused before is no first draft and no ruled work. */
async function remake(run, ruling = '', unrefused = !run.ar.length) {
  const { kept, ar } = run;
  if (ar.length && kept.made === printOf(ar)) return undefined;
  let why;
  try { why = await mend(run, ruling, unrefused); } catch (e) {
    if (ourFault(e)) throw e;
    why = e.message;
  }
  kept.fault = why;
  if (!why) kept.made = printOf(ar);
  await run.save();
  return why;
}

/** A turn that holds `t` until a release: nothing more is bought. */
async function holdTalk(run, t, why) {
  t.turns.push({ by: run.seat, kind: 'event', text: why, refusal: true,
    at: new Date().toISOString() });
  await run.save();
  return LATER;
}

/** The maker's answer in a round, or LATER where it gave none: two tries
 * a run, then the clock. After a "stands" that lifted nothing the maker
 * writes one more; the text it was refused, or a second "stands", holds
 * the talk. */
export async function answered(run, t) {
  if (silentHeld(t)) return LATER;
  const after = run.note && !t.turns.some((x) => x.kind === 'answer');
  if (after && run.hold && !t.turns.some((x) => x.released)) {
    return holdTalk(run, t, NOT_LIFTED);
  }
  if (after && isRefused(run.kept.refused, run.ar)) run.kept.made = undefined;
  t.asks = { [run.seat]: 1, ...t.asks };
  const theirs = await receipt(t, async () => {
    const why = await (after ? remake(run, run.note, true) : remake(run));
    if (why === SAME_REFUSED) {
      return holdTalk(run, t, `${SAME_REFUSED}: ${NOT_LIFTED}`);
    }
    return why ? '' : JSON.stringify(run.ar);
  }, run.save, run.seat, (x) => x || undefined);
  return theirs;
}

/** The maker's work on the ruling, with the ruling and the refused text
 * whole; a text once refused is no new work. */
export const ruledWork = (run) => Object.assign(async (order) => {
  const { kept, ar } = run;
  if (kept.made !== printOf(ar) || isRefused(kept.refused, ar)) {
    refuse(run, order);
    kept.made = undefined;
    await run.save();
    const why = await remake(run, `The ruling, which you follow: ${order}\n`
      + `The refused text: ${JSON.stringify(ar)}`, true);
    // the same text again is nothing new, not a failure to report
    if (why) return { nothing: true, ...(why === SAME_REFUSED ? {}
      : { why }) };
  }
  return { event: NEW_WORK };
}, { counted: true });
