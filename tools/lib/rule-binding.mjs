// The rules a film or picture maker is sent (LEDGER 4zn): the blocks that
// bind its action and the short binding page. The reviewer and every
// other action are sent everything; the code checks do not change.
import fs from "node:fs";
import path from "node:path";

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
  return ids.every((id) => lean.has(id));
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
