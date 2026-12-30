// The actions of a call by its step (LEDGER 4zl, 4zn, 4zt): a call on an
// order that names no action is given the action of its step, by code,
// from org/action-steps.json. A step in no row takes the role's nearest
// action, and the gap is recorded as `undeclared step`. A call's own
// declaration always wins (the door asks here only without one).
import fs from "node:fs";
import path from "node:path";
import { actionContext, documentActions, isDocument, judging, ROOT,
  withActions }
  from "./actions.mjs";

export const stepTable = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, "org", "action-steps.json"), "utf8"));

// the loop's own steps of a named step: `x-draft`, `x-review`, repairs
const LOOP = /^(.+?)-(draft|review|adjust|repair(-\d+)?)$/;

/** A step name without the loop's endings. */
export const baseOf = (step) => {
  const m = LOOP.exec(step);
  return m ? baseOf(m[1]) : step;
};

/** The row of a step name, or null: the role's own (`role/step`), the
 * exact name, the first pattern, then the same without loop endings. */
export function rowOf(step, table = stepTable(), role) {
  if (!step) return null;
  const exact = table.steps[`${role}/${step}`] ?? table.steps[step];
  if (exact) return exact;
  const hit = table.patterns.find(([p]) => new RegExp(p).test(step));
  if (hit) return table.steps[hit[1]];
  const loop = LOOP.exec(step);
  const row = loop && rowOf(loop[1], table, role);
  if (!row) return null;
  return loop[2] === "review" ? { ...row, does: "judge" } : row;
}

// a step that writes in Arabic opens the Arabic guide as well
const ARABIC_ROLES = new Set(["arabic-editor", "gulf-reader"]);
const ARABIC_STEP = /(^|-)ar(-|$)|arabic|^sheet-|^gloss-/i;

const arabicOf = ({ step, role }, row) => ARABIC_ROLES.has(role)
  || ARABIC_STEP.test(step ?? "")
  ? ["arabic-wording", ...row?.web ? ["web-arabic"] : []] : [];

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
  return { actions: [...new Set([...row.byRole?.[at.role] ?? row.actions,
    ...more, ...arabicOf(at, row)])],
  judge: judged(row, at), add: !!row.add };
}

<<<<<<< HEAD
// an answer to a review's findings, or to a ruling, opens a document's guides
||||||| merged common ancestors
// an answer to a review's findings on a document opens its guides
=======
// an answer to a review's findings on a document is that document's step;
// null when the step is no document's
>>>>>>> origin/claude/w-fourth-join
function docsOf(step, root) {
  const base = baseOf(step ?? "");
<<<<<<< HEAD
  const name = /^(?:answers|ruled)-(.+?)(-v\d+)?$/.exec(base)?.[1] ?? base;
  return name ? documentActions(name, { root }) : [];
||||||| merged common ancestors
  const name = /^answers-(.+?)(-v\d+)?$/.exec(base)?.[1] ?? base;
  return name ? documentActions(name, { root }) : [];
=======
  const name = /^answers-(.+?)(-v\d+)?$/.exec(base)?.[1] ?? base;
  return name && isDocument(name, root)
    ? documentActions(name, { root }) : null;
>>>>>>> origin/claude/w-fourth-join
}

/** { actions, judge, add, gap? } of a call by its step, or null when
 * the call is on no order and its step is in no row. `add`: the row's
 * actions join those a call declares; Arabic is added in any case.
 * `stepAs` names the row when one step makes two different calls. */
export function forStep(at, root = ROOT) {
  const table = stepTable(root);
  const ctx = actionContext();
  const step = ctx.stepAs ?? at.step;
  const call = { ...at, step, pieces: at.pieces ?? ctx.pieces };
  const row = rowOf(step, table, at.role);
  if (row) return found(row, call, table);
  const doc = step ? docsOf(step, root) : null;
  if (doc) {
    return { actions: [...doc, ...arabicOf(call, { web: true })],
      judge: judging({ step }) || at.stepKind === "review" };
  }
  const asked = table.askSteps[at.askStep];
  if (asked) return found(asked, call, table);
  if (!at.order) return null;
  const actions = table.roles[at.role] ?? table.roles["*"];
  return { actions, judge: at.stepKind === "review" || judging(at),
    gap: { action: actions[0], is: "a step with no actions listed",
      why: `undeclared step ${step ?? "none"}`, undeclared: true } };
}

/** The actions of a call: its own when it declares any (with its row's,
 * where the row adds them, and Arabic), else its step's. */
export function actionsFor(declared, at, root = ROOT) {
  const step = forStep(at, root);
  if (!declared.length) return { actions: step?.actions ?? [], step };
  const more = step?.add ? step.actions
    : step?.actions.filter((a) => /arabic/.test(a)) ?? [];
  return { actions: [...new Set([...declared, ...more])], step: null };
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
