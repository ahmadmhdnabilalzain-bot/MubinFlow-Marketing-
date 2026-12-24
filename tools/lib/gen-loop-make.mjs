// The one paid make (the owner, 24 December: no credits spent twice for
// one thing). The sheet has been drafted and reviewed, with no vendor
// call, before this. The thing is made once from it and judged; only a
// named fault makes it again, two at most. The count is written before
// each call, and what is on file is judged or taken, never bought again.
import { LoopRefusal } from "./gen-loop-config.mjs";
import { shelfOf } from "./gen-loop-shelf.mjs";
import { UsageRefusal } from "./usage.mjs";

export const MOST_MAKES = 2;
const ASK = "Judge the made thing below against the same segments and its "
  + "approved sheet. An adjustment is a fault that needs it made again; "
  + "none found needs a reason per segment.";

const sheetTask = (ctx, plan, made) => `${ASK}\n\n${ctx.job.task}\n\n`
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

/** Buys make `at.n` of the sheet: counted first, filed as it arrives. */
async function buy(ctx, shelf, at, steps) {
  if (at.n >= MOST_MAKES) {
    throw refusal(ctx, `bought ${at.n} times and nothing is on file`);
  }
  at.n += 1;
  const entry = { job: ctx.job.id, n: at.n, of: MOST_MAKES,
    at: new Date().toISOString() };
  shelf.count(entry);
  ctx.record.makes.push(entry);
  ctx.ports.making?.(entry);
  try {
    at.made = await steps.render(at.plan);
  } catch (e) {
    // refused by the spend gate: nothing went, so it is not a make
    if (e instanceof UsageRefusal) shelf.count({ ...entry, unsent: true });
    throw e;
  }
  at.faults = undefined;
  at.filed = at.n;
  shelf.put(at.filed, { plan: at.plan, made: at.made, status: "made" });
}

/** Where a run starts: the filed thing, its sheet and its faults. */
async function start(ctx, shelf, sheet, steps) {
  const { n, filed } = shelf.last();
  if (!filed) return { n, plan: await steps.fit(sheet) };
  ctx.record.taken = true;
  return { n, plan: filed.plan, made: filed.made, faults: filed.faults,
    filed: filed.n };
}

/** Makes the thing from the approved sheet. `steps`: { fit(text),
 * render(plan), judge(task, files), mend(plan, faults) }. */
export async function makeJudged(ctx, sheet, steps) {
  ctx.record.makes = [];
  ctx.record.judged = [];
  const shelf = shelfOf(ctx.job);
  const at = await start(ctx, shelf, sheet, steps);
  for (;;) {
    if (!at.made) await buy(ctx, shelf, at, steps);
    const { plan, made } = at;
    if (at.faults === undefined) {
      at.faults = await faultsOf(ctx, plan, made, steps);
    }
    const faults = at.faults;
    const keep = (status) => shelf.put(at.filed,
      { plan, made, faults, status });
    ctx.record.judged.push(faults ?? UNSEEN(ctx.job.kind));
    if (!faults?.length) {
      keep("passed");
      return made;
    }
    keep("faulty");
    const next = at.n < MOST_MAKES
      ? await steps.fit(await steps.mend(plan, faults)) : plan;
    // the same sheet again would buy the same fault: stop
    if (next === plan) {
      keep("refused");
      throw refusal(ctx, `made ${at.n} times and still faulty: ${
        named(faults)}`, made);
    }
    Object.assign(at, { plan: next, made: undefined });
  }
}
