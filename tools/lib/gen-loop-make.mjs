// The one paid make (the owner, 24 December: no credits spent twice for
// one thing). The sheet has been drafted and reviewed, with no vendor
// call, before this. The thing is made once from it and judged; only a
// named fault makes it again, two at most, and the judge who named it
// reads the new one (made-talk.mjs). The count is written before
// each call, and what is on file is judged or taken, never bought again.
import { changed } from "./really-changed.mjs";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { locked } from "./gen-loop-lock.mjs";
import { HELD_FOR, madeTalk, madeTalkId, stopped }
  from "./made-talk.mjs";
import { shelfOf } from "./gen-loop-shelf.mjs";
import { jobKey, letGo } from "./paid-jobs.mjs";
import { atPlace } from "./paid-place.mjs";
import { neverAccepted, watch } from "./usage-watch.mjs";
import { UsageRefusal } from "./usage.mjs";

export const MOST_MAKES = 2;
/** What the thing is made from, apart from any drafted words. */
const tagOf = (job) => jobKey(job.task, job.model ?? null,
  (job.files ?? []).map((f) => jobKey(String(f.bytes ?? f))));
/** Calls in a row the vendor never accepted before the run stops. */
export const MOST_TRIES = 3;
const ASK = "Judge the made thing below against the same segments and its "
  + "approved sheet. An adjustment is a fault that needs it made again; "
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
      throw new LoopRefusal("the review of a visual job carries no picture");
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

/** Counts make `at.n + 1`, then renders it. Null: the vendor never
 * accepted the call, so it is a try and the count is taken back. A make an
 * earlier run counted and never filed (`at.owed`) is not counted again:
 * its job is collected. Only where that try was lost is a new one. */
async function attempt(ctx, shelf, at, steps) {
  const entry = { job: ctx.job.id, n: at.n + 1, of: MOST_MAKES,
    at: new Date().toISOString() };
  const owed = at.owed === entry.n;
  if (!owed) shelf.count({ ...entry, plan: at.plan });
  ctx.record.makes.push(entry);
  ctx.ports.making?.(entry);
  const sent = [];
  try {
    // the piece, place and take this make is: what its paid asks are
    // named by, whatever words were drafted for it
    const made = await watch(sent, () => atPlace(`${ctx.ports.folder?.dir
      ?? ''}:${ctx.job.id}:${ctx.job.place ?? ''}:${tagOf(ctx.job)}:${
      entry.n}`, () => steps.render(at.plan)));
    at.n = entry.n;
    at.owed = undefined;
    if (owed && made.after) {
      at.n += 1;
      shelf.count({ ...entry, n: at.n, plan: at.plan });
    }
    return { made };
  } catch (e) {
    // held or unsent by the paid layer: nothing was bought, it is a try
    const unbought = ['refused', 'unsent'].includes(e.state);
    if (!unbought && !neverAccepted(e, sent)) {
      // a failure with no paid job behind it: the make is used, not owed
      if (!e.state) shelf.spent(entry);
      throw e;
    }
    shelf.tried(entry);
    ctx.record.makes.pop();
    // the spend gate refused: no call went out, so it is no try either
    if (e instanceof UsageRefusal) throw e;
    (ctx.record.tries ??= []).push({ ...entry, why: e.message });
    return { error: e };
  }
}

/** Buys the next make and files it; three tries in a row stop with the
 * vendor's own message, and a later run may try again. */
async function buy(ctx, shelf, at, steps) {
  if (at.n >= MOST_MAKES) {
    throw refusal(ctx, `bought ${at.n} times and nothing is on file`);
  }
  let got;
  for (let tries = 1; !got?.made; tries += 1) {
    got = await attempt(ctx, shelf, at, steps);
    if (got.error && tries >= MOST_TRIES) throw got.error;
  }
  Object.assign(at, { made: got.made, faults: undefined, filed: at.n,
    status: "made" });
  shelf.put(at.filed, { plan: at.plan, made: at.made, status: "made" });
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
    filed: filed.n, status: filed.status };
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
 * make where one is left. { words, bought }; null where none is left. */
const remake = (ctx, shelf, at, steps) => async (points) => {
  if (at.n >= MOST_MAKES) return null;
  const mended = await steps.mend(at.plan, [{ what: points,
    where: "the made thing", rule: "the make talk" }]);
  const plan = await steps.fit(mended.text);
  // the maker's own reasons; with none, it is asked in words (made-talk)
  const words = mended.rows.map((r) => r.reason).filter(Boolean)
    .join("; ");
  // the same sheet again would buy the same fault: the words answer
  const bought = changed(at.plan, plan);
  if (bought) {
    Object.assign(at, { plan, made: undefined });
    await buy(ctx, shelf, at, steps);
  }
  return { words, bought };
};

/** The first judging; true where the thing passes it. */
async function passes(ctx, at, steps) {
  if (at.faults === undefined) {
    at.faults = await faultsOf(ctx, at.plan, at.made, steps);
  }
  ctx.record.judged.push(at.faults ?? UNSEEN(ctx.job.kind));
  return !at.faults?.length;
}

/** Files that `ctx`'s made thing is held, with why; answers `why`. */
function held(ctx, shelf, why) {
  shelf.held({ order: ctx.ports.folder?.job, matter: madeTalkId(ctx.job),
    seat: ctx.job.madeBy, why });
  return why;
}

async function madeAndJudged(ctx, shelf, sheet, steps) {
  // a shelf that takes files every make itself, and counts them
  const at = (shelf.take ? null : ctx.part?.waiting?.get())
    ?? await start(ctx, shelf, sheet, steps);
  if (at.status === "refused") {
    throw refusal(ctx, held(ctx, shelf, `${HELD_FOR}: made ${at.n} times `
      + `and still faulty: ${named(at.faults)}`), at.made);
  }
  if (!at.made) await buy(ctx, shelf, at, steps);
  const keep = (status) => {
    at.status = status;
    shelf.put(at.filed,
      { plan: at.plan, made: at.made, faults: at.faults, status });
    ctx.part?.waiting?.put(at);
  };
  const open = ctx.record.talks.some((t) => t.id === madeTalkId(ctx.job));
  if (at.status === "passed" || (!open && await passes(ctx, at, steps))) {
    keep("passed");
    shelf.passed(madeTalkId(ctx.job));
    return at.made;
  }
  // a make no one has read yet stays filed so
  if (!open || at.status !== "made") keep("faulty");
  const talk = await madeTalk(ctx, at.faults, {
    made: () => at.made, sheet: () => steps.sheet(at.plan, at.made),
    left: () => at.n < MOST_MAKES, unread: () => at.status === "made",
    read: (faults) => {
      at.faults = faults;
      keep("faulty");
    },
    rebuy: remake(ctx, shelf, at, steps) }, steps.seats);
  const why = stopped(talk, at.n);
  // what is filed with a refused thing: the judge's last words
  at.faults = why ? [{ what: talk.turns.findLast((x) => ["ask", "again"]
    .includes(x.kind)).text, where: "the made thing",
    rule: "the make talk" }] : [];
  keep(why ? "refused" : "passed");
  if (why) {
    held(ctx, shelf, why.message);
    throw Object.assign(why, { made: at.made, record: ctx.record });
  }
  shelf.passed(madeTalkId(ctx.job));
  return at.made;
}
