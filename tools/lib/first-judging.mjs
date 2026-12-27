// The first judging of a made thing, before any talk on it. A judge that
// breaks or says nothing usable is asked again on the common clock (10
// minutes, 1, 6 and 12 hours, then every 6). Nothing waits without the row
// that wakes it: filed before the mark, and made sure of at every run that
// waits. The count is filed by the piece, the same for every shelf, before
// the judge is asked. Nothing made is bought again for it. A mark still
// `open` is a run that died asking, not a silent judge: the next run goes
// on at once, and the paid-answer door reads back or holds that asking.
import fs from 'node:fs';
import path from 'node:path';
import { LoopRefusal } from './gen-loop-config.mjs';
import { rowsFor } from './gen-loop-part.mjs';
import { seatsOf } from './gen-loop-talk.mjs';
import { fileHeldIn, rowGoneIn, rowOn, rowsOff } from './held-file.mjs';
import { madeTalkId } from './made-talk.mjs';
import { dueAfter } from './talk-due.mjs';
import { ours } from './talk-quiet.mjs';
import { waitingAt } from './waiting-work.mjs';

function row(ctx, why) {
  const { order, dir, on } = rowsFor(ctx);
  const held = { order, matter: madeTalkId(ctx.job), seat: seatsOf(ctx)
    .reviewer, why };
  // nobody need act: the order's clock runs the step again
  if (dir) fileHeldIn(dir, { ...held, clock: true });
  else rowOn(on, { ...held, clock: true });
}

function rowGone(ctx) {
  const { dir, on } = rowsFor(ctx);
  if (dir) rowGoneIn(dir, madeTalkId(ctx.job));
  else rowsOff(on, [madeTalkId(ctx.job)]);
}

const waits = (ctx, why) => Object.assign(new LoopRefusal(why),
  { record: ctx.record });

/** { n, since, last, why } of the askings that failed, on file. */
function countOf(ctx, shelf) {
  const dir = rowsFor(ctx).dir ?? shelf.dir;
  return waitingAt(dir && path.join(dir, 'judging', `${shelf.key}.json`));
}

/** True where a clock time has come since the last asking; times missed
 * are one asking, not several. */
function due({ since, last }, now) {
  let n = 0;
  while (since + dueAfter(n) * 60_000 <= last) n += 1;
  return now >= since + dueAfter(n) * 60_000;
}

/** A person released `matter`: its first judging under `dir` waits for no
 * clock. Marked open, as an asking nobody answered: the next run asks. */
export function askNow(dir, matter) {
  const at = path.join(dir, 'judging');
  if (!fs.existsSync(at)) return;
  for (const f of fs.readdirSync(at).filter((n) => n.endsWith('.json'))) {
    const count = waitingAt(path.join(at, f));
    const work = count.get();
    if (work?.matter === matter) count.put({ ...work, open: true });
  }
}

/** `judge()`'s faults; a throw where it has not judged yet. */
export async function judgedOnClock(ctx, shelf, judge) {
  const count = countOf(ctx, shelf);
  const failed = count.get();
  const now = Date.now();
  if (failed && !failed.open && !due(failed, now)) {
    row(ctx, failed.why);
    throw waits(ctx, 'the first judging is waiting for its clock');
  }
  const asked = { matter: madeTalkId(ctx.job),
    n: (failed?.n ?? 0) + (failed?.open ? 0 : 1),
    since: failed?.since ?? now, last: now,
    why: 'the first judging did not come through' };
  row(ctx, asked.why);
  count.put({ ...asked, open: true });
  try {
    const faults = await judge();
    rowGone(ctx);
    count.drop();
    return faults;
  } catch (e) {
    if (ours(e)) {
      if (failed) count.put(failed);
      else {
        rowGone(ctx);
        count.drop();
      }
      throw e;
    }
    const why = `${asked.why}: ${e.message}`;
    count.put({ ...asked, why });
    throw waits(ctx, why);
  }
}
