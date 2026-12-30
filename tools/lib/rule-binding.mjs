// The short page of lines that bind a talk reply or a maker's write, and
// the trimming of a message against the system text.
import fs from "node:fs";
import path from "node:path";

const json = (root, f) => {
  const p = path.join(root, "org", f);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
};
const text = (x) => x.join ? x.join.join("") : x;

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
