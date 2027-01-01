// A seat's answer in an approval talk. One that cannot be read whole is
// unusable: asked again saying why, never a verdict.
import { askUntil, heldSilent, runTime } from './talk-ask.mjs';
import { rulerAsks } from './talk-manager.mjs';
import { LATER } from './talks.mjs';

/** The seat's answer to `input`, or '' where it cannot be read whole.
 * `again` says why it is asked again. */
export async function heard(run, input, again) {
  try {
    return await run.ask(again ? { ...input, unreadable: true } : input);
  } catch (e) {
    if (!e.unusable) throw e;
    return '';
  }
}

/** Whether `who`'s last answered call on this talk brought nothing that
 * could be read, by the talk's record of its calls. */
export function saysWhy(run, t, who) {
  const now = run.open?.(t.id) ?? t;
  const last = (now.calls ?? []).findLast((c) => c.by === who && c.end);
  return last?.end === 'silent'
    || (who === now.ruler && rulerAsks(now) > 0);
}

/** The clock of the run's calls: its own where it brings one. */
const clockOf = (run) => {
  const now = run.now ?? (() => new Date().toISOString());
  return { instant: now(), now };
};

/** What `read` takes from `who`'s answer to `input`, asked once: LATER
 * where it cannot be read. On a talk still open the call is timed by the
 * talk's clock and on its record; the maker's word on ruled work is no turn
 * of the talk, and its act's own hold times it. */
export async function askSeat(run, was, who, input, read) {
  const t = run.open?.(was.id) ?? was;
  const ask = () => heard(run, input, saysWhy(run, t, who));
  if (t.state === 'confirmed') return read(await ask()) || LATER;
  const got = await runTime.run(clockOf(run), () =>
    askUntil(t, who, ask, read, run.save));
  return got || LATER;
}

/** The answerer's own words, one asking a run, each on the talk's record;
 * a silent one holds the talk until the clock asks again. Words left empty are
 * silence: '', which the talk refuses, and no try is counted. */
export async function wordOf(run, was, input) {
  // the talk as it stands on file: the counts are filed on it
  const t = run.open?.(was.id) ?? was;
  let empty = false;
  // the run's clock is the clock of its calls
  const got = await runTime.run(clockOf(run), () =>
    askUntil(t, t.to, async () => {
      const reply = await heard(run, input, saysWhy(run, t, t.to));
      empty = typeof reply?.words === 'string' && !reply.words.trim();
      return empty ? LATER : reply;
    }, (r) => String(r?.words ?? '').trim() || undefined, run.save));
  // not due: it waits; no words at all are the talk's to refuse
  if (got === LATER) return empty ? '' : LATER;
  return got !== undefined ? got
    : heldSilent(t, t.to, run.save, clockOf(run).instant);
}

/** The maker's word on ruled work: done or not, in its own words. */
export const doneWord = (run, t, maker, order) => askSeat(run, t, maker, {
  kind: 'answer', ruling: true, seat: maker, asker: t.asker,
  artifact: run.artifact, question: order }, (r) => {
  const words = String(r?.words ?? '').trim();
  return typeof r?.confirmed === 'boolean' && words
    && { confirmed: r.confirmed, words };
});
