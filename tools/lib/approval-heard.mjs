// A seat's answer in an approval talk. One that cannot be read whole is
// unusable: asked again saying why, never a verdict.
import { askUntil, heldSilent } from './talk-ask.mjs';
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

/** Whether `who` was already asked on this talk, by its counts on file. */
export function saysWhy(run, t, who) {
  const now = run.open?.(t.id) ?? t;
  return (now.asks?.[who] ?? 0) > 1
    || (who === now.ruler && rulerAsks(now) > 0);
}

/** What `read` takes from the answer to `input`. No words are silence:
 * asked three times in all, then the talk is held. Code never gives a
 * seat a view. */
export async function askSeat(run, input, read) {
  let unread = false;
  for (let n = 0; n < 3; n += 1) {
    const reply = await heard(run, input, unread);
    const got = read(reply);
    if (got) return got;
    unread = reply === '';
  }
  return LATER;
}

/** The answerer's own words, the askings counted on the talk and so held
 * across runs; after the last one the talk is held. Words left empty are
 * silence: '', which the talk refuses, and no try is counted. */
export async function wordOf(run, was, input) {
  // the talk as it stands on file: the counts are filed on it
  const t = run.open?.(was.id) ?? was;
  const got = await askUntil(t, t.to, async () => {
    const reply = await heard(run, input, saysWhy(run, t, t.to));
    const empty = typeof reply?.words === 'string' && !reply.words.trim();
    return empty ? LATER : reply;
  }, (r) => String(r?.words ?? '').trim() || undefined, run.save);
  if (got === LATER) return '';
  return got !== undefined ? got : heldSilent(t, t.to, run.save);
}
