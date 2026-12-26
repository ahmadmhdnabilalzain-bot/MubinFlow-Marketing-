// The first judging of a made thing, before any talk on it. A judge that
// breaks or says nothing usable is asked again on the common clock (10
// minutes, 1, 6 and 12 hours, then every 6); after the third failure the
// thing has one row. Nothing made is bought again for it.
import { LoopRefusal } from './gen-loop-config.mjs';
import { rowsFor } from './gen-loop-part.mjs';
import { seatsOf } from './gen-loop-talk.mjs';
import { fileHeldIn, rowGoneIn, rowOn, rowsOff } from './held-file.mjs';
import { madeTalkId } from './made-talk.mjs';
import { dueAfter } from './talk-due.mjs';
import { ours } from './talk-quiet.mjs';

const TOLD_AFTER = 3;

function row(ctx, why) {
  const { order, dir, on } = rowsFor(ctx);
  const held = { order, matter: madeTalkId(ctx.job), seat: seatsOf(ctx)
    .reviewer, why };
  if (dir) fileHeldIn(dir, held);
  else rowOn(on, held);
}

function rowGone(ctx) {
  const { dir, on } = rowsFor(ctx);
  if (dir) rowGoneIn(dir, madeTalkId(ctx.job));
  else rowsOff(on, [madeTalkId(ctx.job)]);
}

const waits = (ctx, why) => Object.assign(new LoopRefusal(why),
  { record: ctx.record });

/** `judge()`'s faults; a throw where it has not judged yet. `at` keeps the
 * failures: { n, since }. */
export async function judgedOnClock(ctx, at, judge) {
  const failed = at.unjudged;
  const now = Date.now();
  if (failed && now - failed.since < dueAfter(failed.n - 1) * 60_000) {
    throw waits(ctx, 'the first judging is waiting for its clock');
  }
  try {
    const faults = await judge();
    delete at.unjudged;
    if (failed) rowGone(ctx);
    return faults;
  } catch (e) {
    if (ours(e)) throw e;
    at.unjudged = { n: (failed?.n ?? 0) + 1, since: failed?.since ?? now };
    ctx.part?.waiting?.put(at);
    const why = `the first judging did not come through: ${e.message}`;
    if (at.unjudged.n >= TOLD_AFTER) row(ctx, why);
    throw waits(ctx, why);
  }
}
