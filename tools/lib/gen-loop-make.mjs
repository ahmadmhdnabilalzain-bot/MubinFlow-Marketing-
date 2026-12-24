// The one paid make (the owner, 24 December: no credits spent twice for
// one thing). The sheet has been drafted and reviewed, with no vendor
// call, before this. The thing is made once from it and judged; only a
// named fault makes it again, two at most. The count is written before
// each call.
import fs from "node:fs";
import path from "node:path";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { jobDir, usageContext } from "./usage.mjs";

export const MOST_MAKES = 2;
const ASK = "Judge the made thing below against the same segments and its "
  + "approved sheet. An adjustment is a fault that needs it made again; "
  + "none found needs a reason per segment.";

/** The count, on the record and beside the job's usage lines. */
function count(ctx, n) {
  const at = { job: ctx.job.id, n, of: MOST_MAKES,
    at: new Date().toISOString() };
  ctx.record.makes.push(at);
  ctx.ports.making?.(at);
  const c = usageContext();
  const dir = c.dir ?? (c.root && c.job ? jobDir(c.root, c.job) : null);
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, "makes.jsonl"), `${JSON.stringify(at)}\n`);
}

const sheetTask = (ctx, plan, made) => `${ASK}\n\n${ctx.job.task}\n\n`
  + `--- approved sheet ---\n${plan}\n\n--- the made thing ---\n${
    made.note ?? ""}`;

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

/** Makes the thing from the approved sheet. `steps`: { fit(text),
 * render(plan), judge(task, files), mend(plan, faults) }. */
export async function makeJudged(ctx, sheet, steps) {
  ctx.record.makes = [];
  ctx.record.judged = [];
  let plan = await steps.fit(sheet);
  for (let n = 1; ; n += 1) {
    count(ctx, n);
    const made = await steps.render(plan);
    const faults = await faultsOf(ctx, plan, made, steps);
    ctx.record.judged.push(faults ?? "not judged: nothing to look at");
    if (!faults?.length) return made;
    const next = n < MOST_MAKES
      ? await steps.fit(await steps.mend(plan, faults)) : plan;
    // the same sheet again would buy the same fault: stop
    if (next === plan) {
      const err = new LoopRefusal(`made ${n} times and still faulty: ${
        named(faults)}`);
      throw Object.assign(err, { made, record: ctx.record });
    }
    plan = next;
  }
}
