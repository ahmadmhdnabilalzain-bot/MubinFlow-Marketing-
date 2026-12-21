// Card fidelity (docs/plan/pool-knowledge-upgrade.md, unit 6): a rule
// card is the short form of a LEDGER entry, and a short form may lose
// a clause that changes what an agent does. This finds the clauses of
// an entry that its cards (the card and the `more` cards) do not
// carry. Deterministic, no model call.
//
// A clause is a sentence of the entry's rule with a must, never, only,
// each, every or always, a number, or a named step (then, step N, a
// numbered list). A card keeps a clause when it holds every number of
// the clause and enough of the clause's content words (stems).
import fs from "node:fs";
import path from "node:path";
import { ledgerRows } from "./ledger-digest.mjs";
import { loadScope, cardOf, moreEntries } from "./ledger-scope.mjs";
import { loadSupersedes, isReplaced } from "./ledger-supersedes.mjs";

const DEONTIC = /\b(must|never|only|each|every|always|cannot)\b/i;
const STEP = /\bthen\b|\bstep \d|\(\d\)|\bstage \d/i;
const NUMBER = /\d/;
const STOP = new Set(("the a an and or of to in on at by for with from is "
  + "are be it its this that these those as not no we our you your they "
  + "their them if when then than so but can will should must shall do "
  + "does did has have had was were also any all one two into out up "
  + "over per what which who how why more most may might would could "
  + "owner owners said says say ruling rule rules fact unit source "
  + "words their there here just very too own same such").split(" "));
export const KEEP = 0.5;
// A pointer to the owner's words in docs/ holds no rule of its own.
const POINTER = /The owner's words are in `[^`]*`\.?/gi;
// Dates, file paths and cross-references to other ids are not clauses.
const NOISE = [/\b\d{4}-\d\d-\d\d\b/g, /`[^`]*`/g,
  /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*/g,
  /\(\s*4[a-z]{1,2}(?:[,;]?\s*(?:and\s+)?4[a-z]{1,2})*\s*\)/g,
  /\b4[a-z]{2}\b/g];
const plain = (t) => NOISE.reduce((x, n) => x.replace(n, " "), t);

/** The text of an entry that states its rule: after `Rule:` when it
 * has one, else the whole body; the fact, unit and source tails and
 * the owner's labels are not rule. */
export function ruleText(body) {
  const m = /\bRule:\s*(.*)$/.exec(body);
  const t = (m ? m[1] : body)
    .split(/\s(?:Fact|Unit|Source|Why):/)[0]
    .replace(/\*\*[^*]{0,40}\*\*:?/g, " ")
    .replace(/\((?:owner|lead)?,? ?(?:\d{4}-\d\d-\d\d|\d+ \w+)\)/gi, " ");
  return t.replace(POINTER, " ").replace(/\s+/g, " ").trim();
}

/** The sentences of a text (also split at a semicolon). */
export function sentences(text) {
  return text.split(/(?<![A-Za-z]\.[a-z])(?<![0-9])(?<=[.;?!])\s+/)
    .map((s) => s.trim()).filter((s) => s.length > 3);
}

/** The clauses of a rule text: sentences that change what an agent
 * does (the triggers named above). */
export const clausesOf = (text) => sentences(text).filter((s) => {
  const p = plain(s);
  return DEONTIC.test(p) || NUMBER.test(p) || STEP.test(p);
});

const nums = (t) => (plain(t).replace(/(\d),(\d)/g, "$1$2")
  .match(/\d+(?:\.\d+)?/g) ?? []);

/** Content stems of a text: lower case, no stop words, first five
 * letters of the word with a plural or ending taken off. */
export function stems(text) {
  const out = new Set();
  for (const w of text.toLowerCase().match(/[a-z][a-z'-]*/g) ?? []) {
    const b = w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, "");
    if (b.length > 2 && !STOP.has(w) && !STOP.has(b)) {
      out.add(b.slice(0, 5));
    }
  }
  return out;
}

/** Whether the cards carry the clause. */
export function keeps(clause, cardText) {
  const have = new Set(nums(cardText));
  if (!nums(clause).every((n) => have.has(n))) return false;
  const want = stems(clause), got = stems(cardText);
  if (!want.size) return true;
  let hit = 0;
  for (const s of want) if (got.has(s)) hit++;
  return hit / want.size >= KEEP;
}

/** A short stable id of a clause: the stems, sorted, hashed (so a
 * reworded clause with the same words keeps its id). */
export function fingerprint(clause) {
  let h = 5381;
  for (const c of [...stems(clause)].sort().join(" ")) {
    h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  }
  return h.toString(36);
}

/** The texts a door can hold: the card with the further cards of the
 * whole scope, alone and with the cards scoped to each named service.
 * A clause is carried when some door holds it whole. */
function doorTexts(card, more) {
  const named = new Set(more.flatMap((m) => m.services ?? []));
  const open = more.filter((m) => !m.services).map((m) => m.text);
  return [[], ...[...named].map((s) => more.filter((m) => m.services
    ?.includes(s)).map((m) => m.text))].map((x) => [card, ...open, ...x]
    .join(" "));
}

/** [{id, clause, fp}] the clauses of every card-carrying entry that
 * its cards drop. `rows` is ledgerRows(text); `scope` the scope file. */
export function droppedClauses(rows, scope, replaced = {}) {
  const out = [], seen = new Set();
  for (const r of rows) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    if (scope.scope?.[r.id] === "lead" || !scope.scope?.[r.id]) continue;
    const card = cardOf(r, scope);
    if (!card) continue;
    const doors = doorTexts(card, moreEntries(r.id, scope));
    for (const c of clausesOf(ruleText(r.body ?? ""))) {
      if (doors.some((t) => keeps(c, t))
        || isReplaced(r.id, c, replaced)) continue;
      out.push({ id: r.id, clause: c, fp: fingerprint(c) });
    }
  }
  return out;
}

export const KNOWN_FILE = "org/card-fidelity-known.json";

/** The known drops of the file: Map(id -> Set(fp)). */
export function loadKnown(root) {
  const f = path.join(root, KNOWN_FILE);
  const known = fs.existsSync(f)
    ? JSON.parse(fs.readFileSync(f, "utf8")).known ?? {} : {};
  return new Map(Object.entries(known).map(([k, v]) => [k, new Set(v)]));
}

/** The noise of the file: {id: {fp: reason}}. A hit that is only a
 * fragment of a split owner quote is marked here, with its reason. */
export function loadNoise(root) {
  const f = path.join(root, KNOWN_FILE);
  return fs.existsSync(f)
    ? JSON.parse(fs.readFileSync(f, "utf8")).noise ?? {} : {};
}

/** The drops of the repository at `root`: [] when it has no ledger.
 * A drop marked as noise in the known file is not counted. */
export function repoDrops(root) {
  const scope = loadScope(root), f = path.join(root, "LEDGER.md");
  if (!scope || !fs.existsSync(f)) return [];
  const noise = loadNoise(root);
  return droppedClauses(ledgerRows(fs.readFileSync(f, "utf8")), scope,
    loadSupersedes(root)).filter((d) => !noise[d.id]?.[d.fp]);
}

/** The text of the known list for these drops (ids and fingerprints
 * only: no clause text is kept in the repository). */
export function knownText(drops, noise = {}) {
  const known = {};
  for (const d of drops) (known[d.id] ??= []).push(d.fp);
  return `${JSON.stringify({ note: [
    "Clauses of ledger entries that their cards do not carry, as they",
    "stood when check 11 (card fidelity) was built: ids and fingerprints",
    "only. Check 11 fails on a drop not listed here, and on a row here",
    "that the card now carries (remove it). The list only shrinks:",
    "`node tools/pool.mjs fidelity` lists the clauses behind it for the",
    "lead; fix the card, then drop the row. `noise` holds the hits that",
    "are only fragments of a split owner quote: id, fingerprint, reason."],
  known, ...(Object.keys(noise).length ? { noise } : {}) }, null, 1)}\n`;
}

/** Faults: a card that drops a clause not on the known list, and a
 * known entry that no longer drops anything (it is to be removed, so
 * the list only ever shrinks). */
export function fidelityFaults(root, drops = repoDrops(root)) {
  const known = loadKnown(root), out = [];
  const now = new Set(drops.map((d) => `${d.id}/${d.fp}`));
  for (const d of drops) {
    if (!known.get(d.id)?.has(d.fp)) out.push(`${d.id}: the card drops `
      + `a clause [${d.fp}]: "${d.clause}"`);
  }
  for (const [id, fps] of known) {
    for (const fp of fps) {
      if (!now.has(`${id}/${fp}`)) out.push(`${id}: ${KNOWN_FILE} lists `
        + `[${fp}], which the card now carries: remove it`);
    }
  }
  return out;
}
