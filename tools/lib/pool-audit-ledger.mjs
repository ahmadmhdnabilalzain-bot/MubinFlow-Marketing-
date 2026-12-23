// The owner's ledger rules as the audit reads them: which rules
// govern agent work, which govern the lead or the repository, and
// which service a rule names (LEDGER 4un, 4uo; W-PAUDIT).
import fs from "node:fs";
import path from "node:path";
import { ledgerRows } from "./ledger-digest.mjs";

/** Rules about the lead's own conduct or the repository: the words of
 * a session, a branch, a worker, a merge, the hand-over file, a
 * checker. A rule that names none of them is read as agent work. */
export const LEAD_WORDS = new RegExp("\\b(the lead|lead's|lead runs|"
  + "workers?|sub-?sessions?|branch(es)?|pull requests?|merg(e|ed|es)|"
  + "hand-?over|commits?|repositor(y|ies)|opus|sonnet|haiku|fable|"
  + "claude\\.md|check-lines|npm run|ledger|line limit|roster file|"
  + "units? of work|session)\\b", "i");

/** The words of each service's work (service ids of the map). */
const words = (...w) => new RegExp(`\\b(${w.join("|")})\\b`, "i");
export const SERVICE_WORDS = {
  website: words("web ?sites?", "web apps?", "landing pages?",
    "templates?", "homepage", "webgl", "hero"),
  "logo-and-identity": words("logos?", "business cards?", "signatures?",
    "stamps?", "identity", "wordmark"),
  "social-content": words("social", "instagram", "tiktok", "reels?",
    "captions?", "content creation", "carousel"),
  "seo-geo": words("seo", "geo", "schema", "keywords?", "ai visibility",
    "search engine"),
  "social-campaigns": words("ads?", "paid", "campaigns?", "ppc",
    "ad platform", "comments? and dms?", "replies to comments"),
  "ugc-photo-video": words("ugc", "photograph\\w*", "videograph\\w*",
    "footage", "film", "video"),
};

/** [{id, title, rule, text}] of the ledger text, in ledger order. */
export function ledgerList(root) {
  const f = path.join(root, "LEDGER.md");
  if (!fs.existsSync(f)) return [];
  return ledgerRows(fs.readFileSync(f, "utf8")).map((r) => ({ ...r,
    text: `${r.title} ${r.rule}` }));
}

/** The class of every ledger-map record: Map(id -> rule|fact|...). */
export function recordClasses(root) {
  const dir = path.join(root, "org/ledger-map"), by = new Map();
  if (!fs.existsSync(dir)) return by;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith(".json")) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const r of Array.isArray(j) ? j : j.rows ?? []) {
      if (r.id && r.class && !by.has(r.id)) by.set(r.id, r.class);
    }
  }
  return by;
}

/** The ledger-map rows of class rule: Map(id -> row). */
export function ruleRecords(root) {
  const dir = path.join(root, "org/ledger-map"), by = new Map();
  if (!fs.existsSync(dir)) return by;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith(".json")) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const r of Array.isArray(j) ? j : j.rows ?? []) {
      if (r.class === "rule" && !by.has(r.id)) by.set(r.id, r);
    }
  }
  return by;
}

export const isLeadRule = (text) => LEAD_WORDS.test(text);

/** The services whose own words a rule's text uses. */
export const servicesNamed = (text) => Object.entries(SERVICE_WORDS)
  .filter(([, re]) => re.test(text)).map(([s]) => s);

/** Whether a rule governs a service's work: general rules (naming no
 * service) govern all; a named one governs those it names. */
export function governs(text, service) {
  if (isLeadRule(text)) return false;
  const named = servicesNamed(text);
  return named.length === 0 || named.includes(service);
}
