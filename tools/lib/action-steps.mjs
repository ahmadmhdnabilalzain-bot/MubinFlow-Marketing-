// The actions of a call by its step (LEDGER 4zl, 4zn, 4zt): a call on an
// order that names no action is given the action of its step, by code,
// from org/action-steps.json. A step in no row takes the role's nearest
// action, and the gap is recorded as `undeclared step`. A call's own
// declaration always wins (the door asks here only without one).
import fs from "node:fs";
import path from "node:path";
import { actionContext, documentActions, judging, ROOT, withActions }
  from "./actions.mjs";

export const stepTable = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, "org", "action-steps.json"), "utf8"));

/** The row of a step name, or null: exact, then the first pattern. */
export function rowOf(step, table = stepTable()) {
  if (!step) return null;
  const exact = table.steps[step];
  if (exact) return exact;
  const hit = table.patterns.find(([p]) => new RegExp(p).test(step));
  if (hit) return table.steps[hit[1]];
  // the loop's own steps of a named step: `x-draft`, `x-review`, repairs
  const loop = /^(.+?)-(draft|review|adjust|repair(-\d+)?)$/.exec(step);
  const row = loop && rowOf(loop[1], table);
  if (!row) return null;
  return loop[2] === "review" ? { ...row, does: "judge" } : row;
}

/** The piece kinds a written piece (or words naming its form) is. */
export function kindsOf(w) {
  const s = typeof w === "string" ? w : "";
  if (s) {
    return [["carousel", /carousel/i], ["film", /film|reel|story/i],
      ["motion", /motion/i], ["post", /\bpost\b/i]]
      .filter(([, re]) => re.test(s)).map(([k]) => k);
  }
  if (w?.film) return ["film"];
  if (w?.motion) return ["motion"];
  if (/reel|story/.test(w?.kind ?? "")) return ["film", "motion"];
  return ["carousel", "post"].includes(w?.kind) ? [w.kind] : [];
}

/** Runs `fn` for a piece of these kinds (kinds, or the piece itself). */
export function withPiece(w, fn) {
  const pieces = Array.isArray(w) ? w : kindsOf(w);
  return pieces.length ? withActions({ pieces }, fn) : fn();
}

const judged = (row, { step, stepKind }) => row.does === "judge"
  || (row.does === "call"
    && (stepKind === "review" || judging({ step })));

function found(row, at, table) {
  const more = row.byPiece ? (at.pieces ?? [])
    .flatMap((k) => table.pieces[k] ?? []) : [];
  return { actions: [...new Set([...row.actions, ...more])],
    judge: judged(row, at) };
}

/** { actions, judge, gap? } of a call that declared none, or null when
 * the call is on no order and its step is in no row. `stepAs` names
 * the row when one step makes two different calls. */
export function forStep(at, root = ROOT) {
  const table = stepTable(root);
  const ctx = actionContext();
  const step = ctx.stepAs ?? at.step;
  const call = { ...at, pieces: at.pieces ?? ctx.pieces };
  const row = rowOf(step, table);
  if (row) return found(row, call, table);
  const doc = step ? documentActions(step, { root }) : [];
  if (doc.length) {
    return { actions: doc, judge: doc[0].startsWith("judge:") };
  }
  const asked = table.askSteps[at.askStep];
  if (asked) return found(asked, call, table);
  if (!at.order) return null;
  const actions = table.roles[at.role] ?? table.roles["*"];
  return { actions, judge: at.stepKind === "review" || judging(at),
    gap: { action: actions[0], is: "a step with no actions listed",
      why: `undeclared step ${step ?? "none"}`, undeclared: true } };
}

/** The writer's and seat's calls, each under the kind of its piece. */
export function byPieceAgents(agents) {
  const of = (name, kinds) => agents[name]
    && ((...a) => withPiece(kinds(a), () => agents[name](...a)));
  const given = (a) => a[1];
  return { ...agents,
    ...Object.fromEntries(Object.entries({
      write: of("write", (a) => [...new Set((a[5] ?? ["post"])
        .flatMap(kindsOf))]),
      repair: of("repair", given), revise: of("revise", given),
      seat: of("seat", given) }).filter(([, f]) => f)) };
}
