// The one paid make (the owner, 24 December: no credits spent twice for
// one thing). The sheet has been drafted and reviewed, with no vendor
// call, before this. The thing is made once from it and judged; only a
// named fault makes it again, two at most, and the judge who named it
// reads the new one (made-talk.mjs). The count is written before
// each call, and what is on file is judged or taken, never bought again.
import { judgedOnClock } from "./first-judging.mjs";
import { gated } from "./make-gate.mjs";
import { rowsFor } from "./gen-loop-part.mjs";
import { fileHeldIn, rowGoneIn, rowOn, rowsOff } from "./held-file.mjs";
import { changed } from "./really-changed.mjs";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { locked } from "./gen-loop-lock.mjs";
import { HELD_FOR, madeTalk, madeTalkId, NO_MAKE, stopped }
  from "./made-talk.mjs";
import { shelfOf } from "./gen-loop-shelf.mjs";
import { alive, askedAt, jobKey, letGo, openAtSlot } from "./paid-jobs.mjs";
import { atPlace, placeUnder } from "./paid-place.mjs";
import { unknownRow } from "./paid-call.mjs";
import { askerOwes } from "./talk-asker.mjs";
import { mostMakes } from "./make-count.mjs";
import { unsettled } from "./talk-state.mjs";
import { neverAccepted, paidSent, watch } from "./usage-watch.mjs";
import { UsageRefusal } from "./usage.mjs";

export const MOST_MAKES = 2;
/** What the thing is made from, apart from any drafted words. */
const tagOf = (job) => jobKey(job.task, job.model ?? null,
  (job.files ?? []).map((f) => jobKey(String(f.bytes ?? f))));
/** The piece, place and take of make `n`: what its paid asks are named
 * by. */
const placeOf = (ctx, n) => `${ctx.ports.folder?.dir ?? ''}:${ctx.job.id}:${
  ctx.job.place ?? ''}:${tagOf(ctx.job)}:${n}`;
/** Whether the door holds anything of take `n`: bought or being bought,
 * end unknown or refused. The door names it within whatever place this
 * loop already runs in. */
const underWay = (ctx, n) => askedAt([placeUnder(), placeOf(ctx, n)]
  .filter(Boolean).join("/"), ctx.ports.folder?.dir);
/** Calls in a row the vendor never accepted before the run stops. */
export const MOST_TRIES = 3;
<<<<<<< HEAD
/** Makes cut before their send, at one place, before it waits for a person. */
const CUTS = 3;
const CUT = "stopped three times before anything was bought";
const ASK = "Judge the made thing below against the same segments and its "
  + "approved sheet. An adjustment is a fault that needs it made again; "
||||||| merged common ancestors
const ASK = "Judge the made thing below against the same segments and its "
  + "approved sheet. An adjustment is a fault that needs it made again; "
=======
const ASK = "Judge the made thing below against the segments above and "
  + "its approved sheet. An adjustment is a fault that needs it made again; "
>>>>>>> origin/claude/w-fourth-join
  + "none found needs a reason per segment.";

export const sheetTask = (ctx, plan, made) => `${ASK}\n\n${ctx.job.task}\n\n`
  + `--- approved sheet ---\n${plan}\n\n--- the made thing ---\n${
    made.note ?? ""}`;

/** What stands in the record where the loop has nothing to look at. */
const UNSEEN = (kind) => (kind === "film" ? "judged by the film checks"
  : "not judged: nothing to look at");

/** The faults the judge names; null when there is nothing to look at. */
async function faultsOf(ctx, plan, made, steps) {
  const files = made.files ?? [];
  if (files.length === 0) {
    if (ctx.job.visual) {
      throw Object.assign(new LoopRefusal("the review of a visual job "
        + "carries no picture"), { ours: true });
    }
    return null;
  }
  return (await steps.judge(sheetTask(ctx, plan, made), files)).adjustments;
}

const named = (faults) => faults.map((f) => f.what).join("; ");

function refusal(ctx, message, made) {
  const err = new LoopRefusal(message);
  return Object.assign(err, { made, record: ctx.record });
}

/** The makes this job's piece may have (make-count.mjs). */
const allowed = (ctx) => mostMakes(ctx.record.talks.filter((t) =>
  `${t.id}#`.startsWith(`${madeTalkId(ctx.job)}#`)), MOST_MAKES);

/** A send of this piece's slot that has no known end stops every other
 * one of the slot: the task's words name a take, never a new purchase
 * beside an unknown one. */
function unknownBeside(ctx, n) {
  const under = (place) => [placeUnder(), place].filter(Boolean).join("/");
  return openAtSlot(under(`${ctx.ports.folder?.dir ?? ""}:${ctx.job.id}:${
    ctx.job.place ?? ""}:`), under(placeOf(ctx, n)), ctx.ports.folder?.dir);
}

/** Counts make `at.n + 1`, then renders it. Null: the vendor never
 * accepted the call, so it is a try and the count is taken back. A make an
 * earlier run counted and never filed (`at.owed`) is not counted again:
 * its job is collected. Only where that try was lost is a new one. */
async function attempt(ctx, shelf, at, steps) {
  const entry = { job: ctx.job.id, n: at.n + 1, of: allowed(ctx),
    at: new Date().toISOString() };
  const owed = at.owed === entry.n;
  const open = unknownBeside(ctx, entry.n);
  if (open) {
    // however the work is now worded, the person who can release it is told
    unknownRow(open);
    throw refusal(ctx, "a send for this piece has no known end: nothing "
      + "else is sent for it until it is released");
  }
  if (!owed) shelf.count({ ...entry, plan: at.plan });
  // counted before the call; it stays counted only where the door has it
  const prior = !shelf.take && ctx.part?.waiting?.get();
  if (!shelf.take) {
    // `open`: under way. A run that finds it so asks this same take again
    ctx.part?.waiting?.put({ ...(prior || { plan: at.plan }), n: entry.n,
      open: process.pid });
  }
  ctx.record.makes.push(entry);
  ctx.ports.making?.(entry);
  const sent = [];
  try {
    // the piece, place and take this make is: what its paid asks are
    // named by, whatever words were drafted for it
    const made = await watch(sent, () => atPlace(placeOf(ctx, entry.n),
      () => steps.render(at.plan)));
    at.n = entry.n;
    at.owed = undefined;
    // sent after a release: the lost send is one more make bought, counted
    // once this one is filed
    return { made, extra: owed && made.after ? entry : null };
  } catch (e) {
    // held or unsent by the paid layer: nothing was bought, it is a try
    const unbought = ['refused', 'unsent'].includes(e.state);
    if (!unbought && !neverAccepted(e, sent)) {
      // with something of it at the door the take is still under way, and
      // is asked again; with nothing there its end is known
      if (!e.state && !underWay(ctx, entry.n)) {
        ended(ctx, shelf, at, { entry, prior, left: paidSent(e, sent) });
      }
      throw e;
    }
    shelf.tried(entry);
    if (!shelf.take) ctx.part?.waiting?.put(prior || { ...at });
    ctx.record.makes.pop();
    // the spend gate refused: no call went out, so it is no try either
    if (e instanceof UsageRefusal) throw e;
    (ctx.record.tries ??= []).push({ ...entry, why: e.message });
    return { error: e };
  }
}

/** A make that failed with nothing at the door: spent where a call left,
 * else no make at all (a silent maker, a fault before the send). */
function ended(ctx, shelf, at, { entry, prior, left }) {
  if (left) shelf.spent(entry);
  else {
    shelf.tried(entry);
    ctx.record.makes.pop();
  }
  if (!shelf.take) {
    ctx.part?.waiting?.put(left ? { ...(prior || { plan: at.plan }),
      n: entry.n } : prior || { ...at });
  }
}

/** Buys the next make and files it; three tries in a row stop with the
 * vendor's own message, and a later run may try again. */
async function buy(ctx, shelf, at, steps) {
  // a release allows one more make, and it starts the run of cuts again
  if (at.cuts >= CUTS && allowed(ctx) === MOST_MAKES) {
    throw refusal(ctx, held(ctx, shelf, `${HELD_FOR}: ${CUT}`));
  }
  if (at.n >= allowed(ctx)) {
    throw refusal(ctx, held(ctx, shelf,
      `${HELD_FOR}: bought ${at.n} times and nothing is on file`));
  }
  const got = await gated(ctx, shelf, async () => {
    let made;
    for (let tries = 1; !made?.made; tries += 1) {
      made = await attempt(ctx, shelf, at, steps);
      // a render that gave nothing, and no error, is a try all the same
      if (!made.made && tries >= MOST_TRIES) {
        throw made.error ?? new Error('the render gave no make');
      }
    }
    return made;
  });
  Object.assign(at, { made: got.made, faults: undefined, filed: at.n,
    status: "made" });
  shelf.put(at.filed,
    { plan: at.plan, made: at.made, status: "made", was: at.was });
  // only now: a run that dies before this takes the same make up again,
  // and with no sheet on the line no run finds it owed
  if (got.extra) {
    at.n += 1;
    shelf.count({ ...got.extra, n: at.n });
  }
  ctx.part?.waiting?.put(at);
  // filed here: the provider's job may be let go
  if (shelf.take || ctx.part?.waiting) letGo(at.made.paidRecords);
}

/** Where a run starts: the filed thing, its sheet and its faults. */
async function start(ctx, shelf, sheet, steps) {
  const { n, filed, owed } = shelf.last();
  if (owed) return { n: n - 1, owed: n, plan: owed.plan };
  if (!filed) return { n, plan: await steps.fit(sheet) };
  ctx.record.taken = true;
  letGo(filed.made.paidRecords);
  return { n, plan: filed.plan, made: filed.made, faults: filed.faults,
    filed: filed.n, status: filed.status, was: filed.was };
}

/** Makes the thing from the approved sheet. `steps`: { fit(text),
 * render(plan), judge(task, files), sheet(plan, made),
 * mend(plan, faults) -> { text, rows }, seats (made-talk.mjs) }. */
export async function makeJudged(ctx, sheet, steps) {
  ctx.record.makes = [];
  ctx.record.judged = [];
  const shelf = shelfOf(ctx.job);
  const run = () => madeAndJudged(ctx, shelf, sheet, steps);
  return shelf.lock ? locked(shelf.lock, run) : run();
}

/** The maker's answer to the judge: mends the sheet and buys the next
 * make where one is left. { words, bought }, or NO_MAKE. */
const remake = (ctx, shelf, at, steps) => async (points, was) => {
  if (at.n >= allowed(ctx)) return NO_MAKE;
  let mended;
  let plan;
  try {
    mended = await gated(ctx, shelf, () => steps.mend(at.plan, [{
      what: points, where: "the made thing", rule: "the make talk" }]));
    plan = await steps.fit(mended.text);
  } catch (e) {
    // marked, so that it is told from a vendor that did not make
    throw Object.assign(e, { mend: true });
  }
  // the maker's own reasons; with none, it is asked in words (made-talk)
  const words = mended.rows.map((r) => r.reason).filter(Boolean)
    .join("; ");
  // the same sheet again would buy the same fault: the words answer
  const bought = changed(at.plan, plan);
  if (bought) {
    // `was`: the thing a make bought on a ruling replaces, filed with it
    Object.assign(at, { plan, made: undefined, was });
    await buy(ctx, shelf, at, steps);
  }
  return { words, bought };
};

/** The first judging; true where the thing passes it. */
async function passes(ctx, shelf, at, steps) {
  if (at.faults === undefined) {
    at.faults = await judgedOnClock(ctx, shelf,
      () => faultsOf(ctx, at.plan, at.made, steps));
  }
  ctx.record.judged.push(at.faults ?? UNSEEN(ctx.job.kind));
  return !at.faults?.length;
}

/** Files that `ctx`'s made thing is held, with why; answers `why`. */
function held(ctx, shelf, why) {
  const { order, dir, on } = rowsFor(ctx);
  const row = { order, matter: madeTalkId(ctx.job), seat: ctx.job.madeBy,
    why };
  if (dir ?? shelf.dir) fileHeldIn(dir ?? shelf.dir, row);
  else rowOn(on, row);
  return why;
}

/** The thing passed: no row holds it any more. */
function passed(ctx, shelf) {
  const { dir, on } = rowsFor(ctx);
  if (dir ?? shelf.dir) rowGoneIn(dir ?? shelf.dir, madeTalkId(ctx.job));
  else rowsOff(on, [madeTalkId(ctx.job)]);
}

/** What an earlier run left under way. A take at the door, or one a live
 * maker holds, is asked for again in its own place: the paid door waits
 * for it or collects it, never buys it twice. One the door has nothing of
 * never left: it was no make, so it is taken back and the cut counted.
 * One seen at the door once stays counted: a released take of the piece
 * may since have gone out under its record. */
function takeUp(ctx, shelf, at) {
  const here = underWay(ctx, at.n);
  if (here) {
    at.seen = at.n;
    ctx.part?.waiting?.put({ ...at });
  }
  if (here || (at.open !== process.pid && alive(at.open))) {
    at.owed = at.n;
    at.n -= 1;
  } else if (at.seen !== at.n) {
    shelf.tried({ job: ctx.job.id, n: at.n, at: new Date().toISOString() });
    at.n -= 1;
    at.cuts = (at.cuts ?? 0) + 1;
    ctx.part.waiting.put({ ...at, open: undefined });
  }
  delete at.open;
}

async function madeAndJudged(ctx, shelf, sheet, steps) {
  // a shelf that takes files every make itself, and counts them
  const at = (shelf.take ? null : ctx.part?.waiting?.get())
    ?? await start(ctx, shelf, sheet, steps);
  if (at.open) takeUp(ctx, shelf, at);
  // a release on the talk buys one more: the refusal no longer stands
  if (at.status === "refused" && at.n < allowed(ctx)) at.status = "faulty";
  if (at.status === "refused") {
    throw refusal(ctx, held(ctx, shelf, `${HELD_FOR}: made ${at.n} times `
      + `and still faulty: ${named(at.faults)}`), at.made);
  }
  if (!at.made) await buy(ctx, shelf, at, steps);
  const keep = (status) => {
    at.status = status;
    shelf.put(at.filed, { plan: at.plan, made: at.made, faults: at.faults,
      status, was: at.was });
    ctx.part?.waiting?.put(at);
  };
  const open = ctx.record.talks.some((t) => t.id === madeTalkId(ctx.job));
  if (at.status === "passed"
    || (!open && await passes(ctx, shelf, at, steps))) {
    keep("passed");
    passed(ctx, shelf);
    return at.made;
  }
  // a make no one has read yet stays filed so
  if (!open || at.status !== "made") keep("faulty");
  const talk = await madeTalk(ctx, at.faults, {
    made: () => at.made, sheet: () => steps.sheet(at.plan, at.made),
    left: () => at.n < allowed(ctx), unread: () => at.status === "made",
    replaced: () => at.was,
    read: (faults) => {
      at.faults = faults;
      keep("faulty");
    },
    rebuy: remake(ctx, shelf, at, steps) }, steps.seats);
  // an asker who owes a word on the new work has stopped nothing yet
  // "still faulty" is never said of a make nobody has read
  const why = askerOwes(talk) || at.status === "made"
    ? null : stopped(talk, at.n);
  // a talk still open passes nothing: the make waits as it is
  if (!why && unsettled(talk)) {
    keep(at.status);
    return at.made;
  }
  // what is filed with a refused thing: the judge's last words
  at.faults = why ? [{ what: talk.turns.findLast((x) => ["ask", "again"]
    .includes(x.kind)).text, where: "the made thing",
    rule: "the make talk" }] : [];
  keep(why ? "refused" : "passed");
  if (why) {
    held(ctx, shelf, why.message);
    throw Object.assign(why, { made: at.made, record: ctx.record });
  }
  passed(ctx, shelf);
  return at.made;
}
