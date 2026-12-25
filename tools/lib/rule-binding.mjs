// The rules a film or picture maker is sent (LEDGER 4zn): the blocks that
// bind its action and the short binding page. The reviewer and every
// other action are sent everything; the code checks do not change.
import fs from "node:fs";
import path from "node:path";
import { withActions } from './actions.mjs';

const json = (root, f) => {
  const p = path.join(root, "org", f);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
};
const text = (x) => x.join ? x.join.join("") : x;
const families = (root, names) => new Set(names.flatMap((n) =>
  json(root, "actions.json")?.families?.[n] ?? []));

/** True when every action of the call is a making film or picture one. */
export function isLean(ids, root) {
  const map = json(root, "rule-actions.json");
  if (!map || !ids?.length) return false;
  const lean = families(root, map.lean);
  // the website guide is a guide to open, not an action with rules
  const acts = ids.filter((id) => id !== 'website-guide');
  return acts.length > 0 && acts.every((id) => lean.has(id));
}

/** Whether the block named binds any of the actions. An unmapped block
 * binds all; social design binds only a picture that may carry words. */
export function binds(map, name, ids, task = "") {
  const row = map.rows.find(([re]) => new RegExp(re).test(name));
  if (!row) return true;
  const to = new Set(row[1].flatMap((x) => map.groups[x] ?? [x]));
  const wordless = /social-design/.test(name)
    && /carries no (words|text)|no words or text/i.test(task);
  return ids.some((id) => to.has(id)
    && !(wordless && id.startsWith("picture-")));
}

/** The page of lines that always bind, each with its source. */
export function bindingPage(root) {
  const rows = json(root, "binding-lines.json")?.lines ?? [];
  if (!rows.length) return "";
  return ["### Lines that bind every film and picture", "", ...rows.map(
    (r) => `- ${text(r.says)} (${r.file})`)].join("\n");
}

/** Lines of the page whose source no longer holds them. */
export function staleLines(root) {
  return (json(root, "binding-lines.json")?.lines ?? []).filter((r) => {
    const p = path.join(root, r.file);
    return !fs.existsSync(p) || !fs.readFileSync(p, "utf8").split("\n")
      .includes(text(r.line));
  }).map((r) => `${r.file}: ${text(r.line)}`);
}

/** The lean rule text from the door's blocks: [name, lines[]] pairs. */
export function leanRules(blocks, ids, task, root) {
  const map = json(root, "rule-actions.json");
  return ["## Rules that bind this action", "",
    ...blocks.filter(([name]) => binds(map, name, ids, task))
      .flatMap(([name, body]) => [`### ${name}`, body, ""]),
    bindingPage(root), ""].join("\n");
}

/** The blocks of a step that has its own row in `steps`: those bound to
 * one of the step's actions. The flow names the step for every call in
 * it, so makers and reviewers read the same bytes (4vc). */
export function stepBlocks(blocks, step, root) {
  const map = step && json(root, "rule-actions.json");
  const ids = map?.steps?.[step];
  return ids ? blocks.filter(([name]) => binds(map, name, ids)) : blocks;
}

/** Whether an action's guides are sent at a step with a row: its own
 * actions, a motion style and the document's own guides. */
export function stepKeeps(step, root) {
  const ids = step && json(root, "rule-actions.json")?.steps?.[step];
  return (id) => {
    const bare = id.replace(/^judge:/, "");
    return !ids || ids.includes(bare) || /^(motion-style|doc-)/.test(bare);
  };
}

/** A paragraph this long is worth sending only once. */
const REPEAT_MIN = 200;

/** `message` without the paragraphs `system` already carries whole. */
export function unrepeated(message, system) {
  const seen = new Set(system.split("\n\n").map((p) => p.trim()));
  return message.split("\n\n").filter((p) => {
    const t = p.trim();
    if (t.length < REPEAT_MIN) return true;
    const again = seen.has(t);
    seen.add(t);
    return !again;
  }).join("\n\n");
}

/** The row each flow's calls are bounded by. */
const STEP_OF = { 'website-concept': 'web-concept',
  'website-design': 'website-design', 'social-design': 'social-design' };

/** Runs `fn` with every call in it inside the flow's step, so the maker
 * and its reviewers read one prefix (4vc). Other flows run as they are. */
export const inRuleStep = (flow, fn) => (STEP_OF[flow]
  ? withActions({ ruleStep: STEP_OF[flow] }, fn) : fn());
