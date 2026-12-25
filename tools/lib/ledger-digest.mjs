// The rules in force of LEDGER.md, one entry each (LEDGER 4tz): the id,
// the title and the whole rule, less what a later entry replaced.
// Carried in every call instead of the whole ledger when the ledger is
// too big to carry.
import fs from "node:fs";
import path from "node:path";
import { RULE_ORDER } from "./rule-order.mjs";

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

const POINTER = /The owner's words are in `[^`]*`( and `[^`]*`)?\.?/g;
/** A last sentence that only leads into a list the ledger has dropped. */
const LEAD_IN = /(^|[.!?]["']?\s+)[^.!?]*:$/;

/** The whole rule of an entry: its "Rule:" clause, else its body with
 * the speaker's label and any pointer to another file taken off. */
function fullRuleOf(body) {
  const rule = /\bRule:\s*(.*)$/.exec(body)?.[1];
  const text = (rule ?? body.replace(/^Owner[^:]{0,60}:\s*/, ""))
    .split(/\s(?:Fact|Unit|Source):/)[0].replace(POINTER, "").trim();
  return text.replace(LEAD_IN, "$1").trim();
}

const joined = (c) => [c].flat().join(" ").trim();
const cardsOf = (id, { card, more }) => card?.[id] === undefined ? ""
  : [card[id], ...(more?.[id] ?? [])].map((c) => joined(c.text ?? c))
    .join(" ");

/** A rule that is only a quoted aside left beside a pointer: a card,
 * where the entry has one, says the rule instead. */
const ASIDE = /^- \*\*Owner, (also|same day)\*\*: "[^"]*"$/;
const stated = (r, inputs) => {
  const t = fullRuleOf(r.body);
  return ASIDE.test(t) ? cardsOf(r.id, inputs) || t : t;
};

/** What the list says after the id, or "" when nothing is in force. A
 * row replaced in part drops its title, which may state the old rule. */
function inForce(r, inputs) {
  const sup = inputs.supersedes?.[r.id];
  if (sup?.gone === "all" || inputs.noRule?.[r.id]) return "";
  // the whole rule is the entry's own, unless part of it is replaced
  const text = sup ? joined(sup.stands ?? "") || cardsOf(r.id, inputs)
    || stated(r, inputs) : stated(r, inputs) || cardsOf(r.id, inputs);
  if (!text) return "";
  if (sup) return `${text} (Replaced in part by ${sup.by.join(", ")}.)`;
  return r.derived || text === r.title ? text : `${r.title} | ${text}`;
}

/** The scope cards and supersede rows of a root, for digestOf. */
export function ruleInputs(root) {
  const read = (rel) => {
    const f = path.join(root, rel);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  };
  const { card, more } = read("org/ledger-scope.json");
  const { supersedes, noRule } = read("org/ledger-supersedes.json");
  return { card, more, supersedes, noRule };
}

/** The generated text of docs/ledger/rules-in-force.md. */
export function digestOf(text, inputs = {}) {
  const out = ["# Rules in force: the owner's ledger, one entry each", "",
    "Generated from LEDGER.md by tools/build-pool.mjs; never edited by",
    "hand. Each entry: id, title, then the whole rule. What a later entry",
    "replaced is left out. The full entry is in LEDGER.md",
    "(`node tools/pool.mjs read LEDGER.md`).", "",
    ...RULE_ORDER.flatMap((t) => wrap(t)), ""];
  for (const r of ledgerRows(text)) {
    const line = inForce(r, inputs);
    if (line) out.push(...wrap(`- ${r.id}: ${line}`));
  }
  return `${out.join("\n")}\n`;
}

/** [{file, text}] when the root has a ledger, else []. */
export function digestFiles(root) {
  const f = path.join(root, "LEDGER.md");
  return fs.existsSync(f) ? [{ file: DIGEST_FILE,
    text: digestOf(fs.readFileSync(f, "utf8"), ruleInputs(root)) }] : [];
}
