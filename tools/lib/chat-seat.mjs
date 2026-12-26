// The seat calls of a chat reply: the review and one call of the reply
// talk, and the words the maker is told and answers with.
import { clientTextFaults } from "./owner-terms-gate.mjs";
import { parseReview, jsonOf } from "./gen-loop-record.mjs";
import { orderAsk } from "./order-context.mjs";
import { withUsage } from "./usage.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["judge:client-message"];

export const carried = (segs) => segs
  .map((s) => `## segment ${s.id}\n${s.text}`).join("\n\n");
const FORM = "Review this reply to a client against the segments. Answer "
  + 'one JSON object {"adjustments":[{"what","where","rule"}],"checked":'
  + '[{"segment","reason"}]}. An empty list needs a reason per segment.';
export const NOTE = "\n\nAdjust your reply as told, say it again whole "
  + "(a reply given by a tool: call it again, the whole reply in `say`), "
  + "and end with a fenced block ```outcomes holding {\"outcomes\":[{\"index\","
  + '"status":"applied|refused","reason"}]}.';
export const OUT = /```outcomes\s*([\s\S]*?)```/;
/** The outcomes of a reply; [] when the block cannot be read. */
export const outcomesOf = (block) => {
  try { return [].concat(jsonOf(block, "the outcomes").outcomes ?? []); }
  catch { return []; }
};

export async function review(o, pool, models, ctx, said, cost) {
  const raw = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  const ask = orderAsk(raw, o.orderFile);
  const a = await withUsage({ actions: ACTIONS,
    ...ctx, step: `${ctx.step}-review`,
    stepKind: "review" }, () =>
    ask({ channel: "loop-review",
      model: models.review, system: FORM, step: "review",
      task: `${carried(pool.segments)}\n\n--- reply ---\n${said}` }));
  cost.usd += a.costUsd ?? 0;
  return parseReview(a.text, pool.segments);
}

/** One seat call of the reply talk. */
export const talkSay = (o, ctx, cost) => async (who, model, system, task) => {
  const raw = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  // metered under the caller's job, as the review is
  const a = await withUsage({ actions: ACTIONS, ...ctx, role: who,
    step: "chat-talk" }, () => orderAsk(raw, o.orderFile)({
    channel: "chat-reply", model, system, step: "review", task }));
  cost.usd += a.costUsd ?? 0;
  return a.text;
};

/** The words of the maker's outcomes: its status and its reason. */
export const told = (rows) => rows.map((r) =>
  [r.outcome, r.reason].filter(Boolean).join(": ")).join("; ");

/** The owner-terms gate at the chat's exit: a fault per line. */
export const ownerTerms = (services) => (t) => clientTextFaults(t,
  `reply:${services.join(",")}`).map((f) =>
  `${f.id}: the term "${f.term}" (line ${f.line})`);
