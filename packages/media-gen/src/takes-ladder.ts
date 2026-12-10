// Stop ladder: given a shot's takes, the next step. Rules from
// cookbook part 4 "Retries: the ladder" and "Take verdicts", read
// 2026-12-10; the earliest rule that fires wins, later numbers are
// ceilings. Pure: it advises, it never spends.
import type { Take } from "./takes-types";

export type Budget = { total: number; unit: "usd" | "credits" };

export type Step =
  | { step: "make-first"; rule: string }
  | { step: "done"; rule: string }
  | { step: "finish-in-post" | "use-edit-lane"; rule: string }
  | { step: "rewrite-one-thing" | "shorten-or-split" | "switch-model"
    | "change-strategy" | "simplify-shot"; rule: string }
  | { step: "stop-and-ask"; rule: string; options: string[] };

const OPTIONS = ["accept the best take", "re-scope the shot",
  "defer the shot", "ship with a marked gap"];
const R = (n: string) => `cookbook part 4, retries ladder, ${n}`;

function spent(t: Take[], unit: Budget["unit"]): number {
  return t.filter((x) => x.cost.unit === unit)
    .reduce((s, x) => s + x.cost.amount, 0);
}
const paid = (t: Take[]) => t.filter((x) => x.cost.amount > 0);

function budgetStep(t: Take[], b: Budget): Step | null {
  const used = spent(t, b.unit);
  const one = t.filter((x) => x.move === "reword").length;
  if (used >= b.total) {
    return { step: "stop-and-ask", options: OPTIONS,
      rule: R("5: the declared budget is spent") };
  }
  if (one >= 10) {
    return { step: "simplify-shot",
      rule: R("5: ten single-line changes, simplify the shot") };
  }
  const progress = t.some((x) => x.verdict === "fix-in-post"
    || x.verdict === "edit");
  if (used >= b.total / 2 && !progress) {
    return { step: "change-strategy",
      rule: R("5: half the budget spent with no progress") };
  }
  return null;
}

function laddered(t: Take[], budget?: Budget): Step {
  const n = t.length;
  const last = t[n - 1]!;
  const prev = t[n - 2];
  if (budget) { const b = budgetStep(t, budget); if (b) return b; }
  if (prev && prev.flaw && prev.flaw === last.flaw) {
    return { step: "rewrite-one-thing",
      rule: R("1: two takes with the same flaw, change one thing") };
  }
  if (!budget && paid(t).length >= 3) {
    return { step: "stop-and-ask", options: OPTIONS,
      rule: R("4: three paid attempts, no declared budget") };
  }
  const moved = (m: string) => t.some((x) => x.move === m);
  if (n >= 2 && !moved("shorten") && !moved("split")) {
    return { step: "shorten-or-split",
      rule: R("2: a second failure means the shot is over-packed") };
  }
  if (n >= 2 && new Set(t.map((x) => x.model)).size === 1) {
    return { step: "switch-model",
      rule: R("3: switch the model for this shot only") };
  }
  return { step: "rewrite-one-thing",
    rule: R("1: change exactly one thing between takes") };
}

/** The next step for one shot, from its takes in order. */
export function nextStep(takes: Take[], budget?: Budget): Step {
  const last = takes[takes.length - 1];
  if (!last) return { step: "make-first", rule: "no take yet" };
  if (last.verdict === "keep") {
    return { step: "done", rule: "the last take was kept" };
  }
  if (last.verdict === "fix-in-post") {
    return { step: "finish-in-post",
      rule: "cookbook part 4, take verdicts: fix in post" };
  }
  if (last.verdict === "edit") {
    return { step: "use-edit-lane",
      rule: "cookbook part 4, take verdicts: use the edit lane" };
  }
  return laddered(takes, budget);
}
