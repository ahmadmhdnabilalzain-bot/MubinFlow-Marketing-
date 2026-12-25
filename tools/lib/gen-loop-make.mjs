// The one paid make (the owner, 24 December: no credits spent twice for
// one thing). The sheet has been drafted and reviewed, with no vendor
// call, before this. The thing is made once from it and judged; only a
// named fault makes it again, two at most, and the judge who named it
// reads the new one (made-talk.mjs). The count is written before
// each call, and what is on file is judged or taken, never bought again.
import { LoopRefusal } from "./gen-loop-config.mjs";
import { locked } from "./gen-loop-lock.mjs";
import { madeTalk, madeTalkId, stopped } from "./made-talk.mjs";
import { shelfOf } from "./gen-loop-shelf.mjs";
import { neverAccepted, watch } from "./usage-watch.mjs";
import { UsageRefusal } from "./usage.mjs";

export const MOST_MAKES = 2;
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
 * accepted the call, so it is a try and the count is taken back. */
async function attempt(ctx, shelf, at, steps) {
  const entry = { job: ctx.job.id, n: at.n + 1, of: MOST_MAKES,
    at: new Date().toISOString() };
  shelf.count(entry);
  ctx.record.makes.push(entry);
  ctx.ports.making?.(entry);
  const sent = [];
  try {
    const made = await watch(sent, () => steps.render(at.plan));
    at.n = entry.n;
    return { made };
  } catch (e) {
    if (!neverAccepted(e, sent)) throw e;
    shelf.tried(entry);
    ctx.record.makes.pop();
    // the spend gate refused: no call went out, so it is no try either
    if (e instanceof UsageRefusal) throw e;
    (ctx.record.tries ??= []).push({ ...entry, why: e.message });
    return { error: e };
  }
}

/** The makes this job may buy: the house two, or what its caller has left. */
const mostOf = (ctx) => Math.min(ctx.job.most ?? MOST_MAKES, MOST_MAKES);

/** Buys the next make and files it; three tries in a row stop with the
 * vendor's own message, and a later run may try again. */
async function buy(ctx, shelf, at, steps) {
  if (at.n >= mostOf(ctx)) {
    throw refusal(ctx, `bought ${at.n} times and nothing is on file`);
  }
  let got;
  for (let tries = 1; !got?.made; tries += 1) {
    got = await attempt(ctx, shelf, at, steps);
    if (got.error && tries >= MOST_TRIES) throw got.error;
  }
  Object.assign(at, { made: got.made, faults: undefined, filed: at.n });
  shelf.put(at.filed, { plan: at.plan, made: at.made, status: "made" });
}

/** Where a run starts: the filed thing, its sheet and its faults. */
async function start(ctx, shelf, sheet, steps) {
  const { n, filed } = shelf.last();
  if (!filed) return { n, plan: await steps.fit(sheet) };
  ctx.record.taken = true;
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
 * make where one is left; null where none is. */
const remake = (ctx, shelf, at, steps) => async (points) => {
  if (at.n >= mostOf(ctx)) return null;
  const mended = await steps.mend(at.plan, [{ what: points,
    where: "the made thing", rule: "the make talk" }]);
  const plan = await steps.fit(mended.text);
  const words = mended.rows.map((r) =>
    [r.outcome, r.reason].filter(Boolean).join(": ")).join("; ");
  // the same sheet again would buy the same fault: the words answer
  if (plan !== at.plan) {
    Object.assign(at, { plan, made: undefined });
    await buy(ctx, shelf, at, steps);
  }
  return words;
};

/** The first judging; true where the thing passes it. */
async function passes(ctx, at, steps) {
  if (at.faults === undefined) {
    at.faults = await faultsOf(ctx, at.plan, at.made, steps);
  }
  ctx.record.judged.push(at.faults ?? UNSEEN(ctx.job.kind));
  return !at.faults?.length;
}

async function madeAndJudged(ctx, shelf, sheet, steps) {
  const at = await start(ctx, shelf, sheet, steps);
  if (at.status === "refused") {
    throw refusal(ctx, `made ${at.n} times and still faulty: ${
      named(at.faults)}`, at.made);
  }
  if (!at.made) await buy(ctx, shelf, at, steps);
  const keep = (status) => shelf.put(at.filed,
    { plan: at.plan, made: at.made, faults: at.faults, status });
  const open = ctx.record.talks.some((t) => t.id === madeTalkId(ctx.job));
  if (at.status === "passed" || (!open && await passes(ctx, at, steps))) {
    keep("passed");
    return at.made;
  }
  keep("faulty");
  const talk = await madeTalk(ctx, at.faults, {
    made: () => at.made, sheet: () => steps.sheet(at.plan, at.made),
    again: remake(ctx, shelf, at, steps) }, steps.seats);
  const why = stopped(talk, at.n);
  // what is filed with a refused thing: the judge's last words
  at.faults = why ? [{ what: talk.turns.findLast((x) => ["ask", "again"]
    .includes(x.kind)).text, where: "the made thing",
    rule: "the make talk" }] : [];
  keep(why ? "refused" : "passed");
  if (why) throw Object.assign(why, { made: at.made, record: ctx.record });
  return at.made;
}
