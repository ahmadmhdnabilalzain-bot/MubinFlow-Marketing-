// The rules in force of LEDGER.md, one short line each (LEDGER 4tz): the
// id, the title and the rule line of every entry. Carried in every call
// instead of the whole ledger when the ledger is too big to carry.
import fs from "node:fs";
import path from "node:path";

export const DIGEST_FILE = "docs/ledger/rules-in-force.md";
export const LEDGER_MAX = 120 * 1024;
const ENTRY = /^- \*\*([0-9][a-z0-9]{1,3}(?:-[a-z])?)\*\*/;
const HEAD = /^### ([0-9][a-z]{1,3}(?:-[a-z])?)\.\s*(.*)$/;

const flat = (a) => a.join(" ").replace(/\s+/g, " ").trim();
const RULING_MAX = 360, BODY_MAX = 200;
/** The text cut to `n` characters at a word (or, with `sentence`, at
 * the last sentence end that leaves at least half of it). */
const cut = (t, n, sentence = false) => {
  if (t.length <= n) return t;
  const c = t.slice(0, n - 3);
  const end = sentence ? Math.max(c.lastIndexOf(". "),
    c.lastIndexOf('." ')) : -1;
  if (end > n / 2) return c.slice(0, end + 1);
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

/** The owner's ruling of an entry (LEDGER 4ut, 4uq): the text after
 * its "Rule:" clause, whole; an entry with none gives its body (the
 * owner's words and the statement of them) with the date and the
 * speaker's label taken off, cut at a sentence end at `max`. */
export function rulingOf(body, max = RULING_MAX) {
  const rule = /\bRule:\s*(.*)$/.exec(body)?.[1];
  const text = (rule ?? body.replace(/^Owner[^:]{0,60}:\s*/, "")).trim();
  return cut(text.split(/\s(?:Fact|Unit|Source):/)[0],
    rule ? max : Math.min(max, BODY_MAX), true);
}

/** The entry's own `Rule:` line, whole, or null when it has none or
 * it runs past `max` characters (a card never shortens a rule). */
export function ruleLineOf(body, max = 160) {
  const m = /\bRule:\s*(.*)$/.exec(body);
  const t = m ? m[1].split(/\s(?:Fact|Unit|Source):/)[0].trim() : "";
  return t && t.length <= max ? t : null;
}

/** [{id, title, rule}] in ledger order; `rule` is the ruling (the
 * title when the entry has no body); `ruleLine` the whole short
 * `Rule:` line or null. */
export function ledgerRows(text) {
  const rows = [];
  let cur = null;
  const close = () => { if (cur) rows.push(cur); cur = null; };
  for (const line of text.split("\n")) {
    const e = ENTRY.exec(line), h = HEAD.exec(line);
    if (e || h || /^#{1,3} /.test(line)) close();
    if (h) cur = { id: h[1], title: h[2], lines: [] };
    else if (e) cur = { id: e[1], lines: [line.replace(ENTRY, "")] };
    else if (cur && line.trim()) cur.lines.push(line.replace(/^> ?/, ""));
  }
  close();
  return rows.map((r) => {
    const body = flat(r.lines).replace(/^\(\d{4}-\d{2}-\d{2}\)\s*/, "");
    const title = r.title || cut(body.replace(/\bRule:.*$/, "").trim()
      || body, 90);
    return { id: r.id, title, derived: !r.title, body,
      rule: body ? rulingOf(body) : title, ruleLine: ruleLineOf(body) };
  });
}

/** What a digest line says after the id: the title and the ruling; the
 * ruling alone when the title was cut from it, the title alone when
 * the entry has nothing else. */
export const lineText = (r) => r.derived || r.rule === r.title ? r.rule
  : `${r.title} | ${r.rule}`;

/** The generated text of docs/ledger/rules-in-force.md. */
export function digestOf(text) {
  const out = ["# Rules in force: the owner's ledger, one line each", "",
    "Generated from LEDGER.md by tools/build-pool.mjs; never edited by",
    "hand. Each line: id, title, then the rule. The whole entry is in",
    "LEDGER.md (`node tools/pool.mjs read LEDGER.md`).", ""];
  for (const r of ledgerRows(text)) {
    out.push(...wrap(`- ${r.id}: ${lineText(r)}`));
  }
  return `${out.join("\n")}\n`;
}

/** [{file, text}] when the root has a ledger, else []. */
export function digestFiles(root) {
  const f = path.join(root, "LEDGER.md");
  return fs.existsSync(f) ? [{ file: DIGEST_FILE,
    text: digestOf(fs.readFileSync(f, "utf8")) }] : [];
}

/** The inputs of the list beside the ledger. A stub until built. */
export const ruleInputs = () => ({});
