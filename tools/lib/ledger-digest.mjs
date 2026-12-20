// The rules in force of LEDGER.md, one short line each (LEDGER 4tz): the
// id, the title and the rule line of every entry. Carried in every call
// instead of the whole ledger when the ledger is too big to carry.
import fs from "node:fs";
import path from "node:path";

export const DIGEST_FILE = "docs/ledger/rules-in-force.md";
export const LEDGER_MAX = 120 * 1024;
const ENTRY = /^- \*\*([0-9][a-z0-9]{1,3})\*\*/;
const HEAD = /^### ([0-9][a-z]{1,3})\.\s*(.*)$/;

const flat = (a) => a.join(" ").replace(/\s+/g, " ").trim();
const cut = (t, n) => {
  if (t.length <= n) return t;
  const c = t.slice(0, n - 3);
  return `${c.slice(0, Math.max(c.lastIndexOf(" "), n / 2))}...`;
};

/** Words wrapped to 80 characters, continuation lines indented. */
function wrap(text, width = 80) {
  const lines = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && cur.length + w.length + 1 > width) {
      lines.push(cur);
      cur = `  ${w}`;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  return [...lines, cur];
}

/** The ids of LEDGER.md: entries (`- **4on**`) and headed sections. */
export function ledgerIds(text) {
  return text.split("\n").map((l) => (ENTRY.exec(l) ?? HEAD.exec(l))?.[1])
    .filter(Boolean);
}

/** [{id, title, rule}] in ledger order. */
export function ledgerRows(text) {
  const rows = [];
  let cur = null;
  const close = () => { if (cur) rows.push(cur); cur = null; };
  for (const line of text.split("\n")) {
    const e = ENTRY.exec(line), h = HEAD.exec(line);
    if (e || h || /^#{1,3} /.test(line)) close();
    if (h) rows.push({ id: h[1], title: h[2], lines: [] });
    else if (e) cur = { id: e[1], lines: [line.replace(ENTRY, "")] };
    else if (cur && line.trim()) cur.lines.push(line);
  }
  close();
  return rows.map((r) => {
    const body = flat(r.lines).replace(/^\(\d{4}-\d{2}-\d{2}\)\s*/, "");
    const rule = /\bRule:\s*(.*)$/.exec(body)?.[1] ?? "";
    return { id: r.id, title: r.title || cut(body.replace(/\bRule:.*$/, "")
      .trim() || body, 90), rule: cut(rule.split(/\s(?:Fact|Unit|Source):/)[0],
      230) };
  });
}

/** The generated text of docs/ledger/rules-in-force.md. */
export function digestOf(text) {
  const out = ["# Rules in force: the owner's ledger, one line each", "",
    "Generated from LEDGER.md by tools/build-pool.mjs; never edited by",
    "hand. Each line: id, title, then the rule. The whole entry is in",
    "LEDGER.md (`node tools/pool.mjs read LEDGER.md`).", ""];
  for (const r of ledgerRows(text)) {
    out.push(...wrap(`- ${r.id}: ${r.title}${r.rule ? ` | ${r.rule}` : ""}`));
  }
  return `${out.join("\n")}\n`;
}

/** [{file, text}] when the root has a ledger, else []. */
export function digestFiles(root) {
  const f = path.join(root, "LEDGER.md");
  return fs.existsSync(f) ? [{ file: DIGEST_FILE,
    text: digestOf(fs.readFileSync(f, "utf8")) }] : [];
}
