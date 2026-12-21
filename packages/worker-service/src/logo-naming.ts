// The logo order's naming step (LEDGER 4rz; plan L20, L31): from the
// brief's naming line, one agent writes a positioning page and a
// shortlist of ten names in English and Arabic; when the brief names an
// old mark, one more page maps the old to the new. Words only: no
// domain is checked, offered or sold (4rz), no price is named (4ro), no
// name is called free or registered. The agent is a port the host
// gives (the real agents, or a stand-in); this file builds its brief,
// checks what came back through the owner-terms gate, and lays the two
// pages out for the kit's `strategy/` folder. Nothing here calls a tool.
import { marketingOwnerTermFaults } from "@payroll/marketing/marketing";
import barred from "../../../org/client-arabic/barred-words.json";
import type { LogoFile } from "./logo-store";

export const NAME_COUNT = 10;
export const POSITIONING_PATH = "strategy/positioning-and-names.txt";
export const REBRAND_PATH = "strategy/rebrand-map.txt";

export type Words = { en: string; ar: string };
export type NameEntry = { en: string; ar: string; why: Words };
/** What the client's brief gives the agent. */
export type NamingBrief = { business: string; sector?: string;
  feelings: string; uses: string; line: string; oldMark?: string };
/** What the agent writes back. */
export type NamingDraft = { positioning: Words; names: NameEntry[];
  rebrand?: Words };
export type NamingAgent = (b: NamingBrief) => Promise<NamingDraft>;

const clean = (s: string | undefined) => (s ?? "").trim();
const ARABIC = /[\u0600-\u06FF]/;
// the stand-in writes English in both languages (4wa: no Arabic is
// written in code); only it is let past the Arabic-letters check
let held = false;
const hasAr = (t: string) => held || ARABIC.test(t);
// a claim about a domain, a registration or a price: never in a name.
// Ordinary words ("registered nurse", "available in", "domain
// expertise", "trademark law") are not claims and are let through; the
// bar is on a statement of status: a domain extension, a domain said to
// be free, taken or held, a name said to be registered, trademarked or
// available, a currency code. The Arabic words come from the data file.
const NEAR = String.raw`[^.\n]{0,25}`;
const CLAIMS = [String.raw`\.(com|ae|net|org|co)\b`,
  String.raw`\bdot\s+(com|ae|net|org|co)\b`,
  String.raw`\bdomains?\b${NEAR}\b(availab\w*|free|taken|registered|`
    + String.raw`secured|reserved|held|bought)\b`,
  String.raw`\b(availab\w*|free|taken|registered|secured|reserved)\b`
    + String.raw`${NEAR}\bdomains?\b`,
  String.raw`\b(registered|reserved|protected)\s+(trade\s?marks?|names?|`
    + String.raw`brands?|domains?)\b`,
  String.raw`\b(is|are|was|been|now|already)\s+(trade\s?marked|`
    + String.raw`registered)\b`,
  String.raw`\b(availab\w*|free|unregistered)\s+(names?|trade\s?marks?)\b`,
  String.raw`\b(AED|USD|dirhams?)\b`];
const BARRED = new RegExp([...CLAIMS, ...barred.ar].join("|"), "i");

/** The brief's naming lines, or null: no line, no step. */
export function namingBriefOf(f: LogoFile | undefined): NamingBrief | null {
  const i = f?.intake;
  const line = clean(i?.naming), old = clean(i?.oldMark);
  if (!f || !i || (!line && !old)) return null;
  return { business: clean(f.business) || clean(i.name), feelings:
    clean(i.feelings), uses: clean(i.uses), line,
  ...(i.sector ? { sector: i.sector } : {}),
  ...(old ? { oldMark: old } : {}) };
}

const wordsOf = (d: NamingDraft): string[] => [d.positioning.en,
  d.positioning.ar, ...(d.rebrand ? [d.rebrand.en, d.rebrand.ar] : []),
  ...d.names.flatMap((n) => [n.en, n.ar, n.why.en, n.why.ar])];

function nameProblems(names: NameEntry[]): string[] {
  const out: string[] = [];
  if (names.length !== NAME_COUNT) {
    out.push(`the shortlist holds ${names.length} names, not ${NAME_COUNT}`);
  }
  const seen = new Set<string>();
  names.forEach((n, i) => {
    const at = `name ${i + 1}`;
    if (!clean(n.en) || ARABIC.test(n.en)) out.push(`${at}: English`);
    if (!hasAr(n.ar)) out.push(`${at}: no Arabic form`);
    if (!clean(n.why.en) || !hasAr(n.why.ar)) {
      out.push(`${at}: the reason lacks a language`);
    }
    const k = clean(n.en).toLowerCase();
    if (seen.has(k)) out.push(`${at}: repeats an earlier name`);
    seen.add(k);
  });
  return out;
}

const isWords = (w: unknown): boolean => typeof w === "object" && w !== null
  && typeof (w as Words).en === "string"
  && typeof (w as Words).ar === "string";

/** A model's draft is data of any shape: the step holds on a wrong
 * one with its reason and never throws out of the order's run. */
function shapeProblems(d: NamingDraft): string[] {
  if (typeof d !== "object" || d === null) return ["the draft is not an "
    + "object"];
  const out: string[] = [];
  if (!isWords(d.positioning)) out.push("the positioning page is not "
    + "text in both languages");
  if (d.rebrand != null && !isWords(d.rebrand)) out.push("the old-to-new "
    + "map is not text in both languages");
  if (!Array.isArray(d.names)) return [...out, "the shortlist is not a "
    + "list"];
  d.names.forEach((n, i) => {
    const ok = typeof n === "object" && n !== null
      && typeof n.en === "string" && typeof n.ar === "string"
      && isWords(n.why);
    if (!ok) out.push(`name ${i + 1}: not an English form, an Arabic form `
      + "and a reason in each language");
  });
  return out;
}

/** What is wrong with a draft, so the step can hold: both languages
 * on every page, ten different names, a map only for an old mark, and
 * no word the owner-terms gate or the domain ban refuses. */
export function namingProblems(d: NamingDraft, b: NamingBrief): string[] {
  const shape = shapeProblems(d);
  if (shape.length) return shape;
  const out = nameProblems(d.names);
  if (!clean(d.positioning.en) || !hasAr(d.positioning.ar)) {
    out.push("the positioning page lacks a language");
  }
  if (b.oldMark && (!d.rebrand || !clean(d.rebrand.en)
    || !hasAr(d.rebrand.ar))) out.push("the old-to-new map is missing");
  if (!b.oldMark && d.rebrand) out.push("a map without an old mark");
  const text = wordsOf(d).join("\n");
  for (const f of marketingOwnerTermFaults(text)) {
    out.push(`owner terms ${f.id}: ${f.line}`);
  }
  for (const line of text.split(/\n/)) {
    if (BARRED.test(line)) out.push(`domain, registration or price: ${line}`);
  }
  return out;
}

const rule = "-".repeat(40);
const numbered = (names: NameEntry[]) => names.map((n, i) =>
  `${i + 1}. ${n.en}  |  ${n.ar}\n   ${n.why.en}\n   ${n.why.ar}`)
  .join("\n");

/** The two pages as the kit's text files. */
export function namingFiles(b: NamingBrief, d: NamingDraft):
Record<string, string> {
  const files: Record<string, string> = { [POSITIONING_PATH]: [
    `Positioning and name shortlist: ${b.business}`, rule,
    "POSITIONING", d.positioning.en, "", d.positioning.ar, rule,
    `SHORTLIST (${d.names.length} names)`, numbered(d.names), rule,
    "Words only: no domain has been checked or held for any name."]
    .join("\n") };
  if (d.rebrand) {
    files[REBRAND_PATH] = [`Old mark to new: ${b.business}`, rule,
      `Old mark: ${b.oldMark ?? ""}`, d.rebrand.en, "", d.rebrand.ar]
      .join("\n");
  }
  return files;
}

/** One agent call, checked: the files, or the problems that hold it. */
export async function runNaming(agent: NamingAgent, b: NamingBrief):
Promise<{ ok: true; files: Record<string, string> }
| { ok: false; message: string }> {
  const draft = await agent(b);
  held = agent === standInNaming;
  const bad = namingProblems(draft, b);
  held = false;
  return bad.length === 0 ? { ok: true, files: namingFiles(b, draft) }
    : { ok: false, message: `the naming draft fails: ${bad.join("; ")}` };
}

/** The stand-in agent: ten labelled placeholders, no model called. */
export const standInNaming: NamingAgent = async (b) => ({
  positioning: { en: `Stand-in positioning for ${b.business}: ${b.line}`,
    ar: `Stand-in positioning for ${b.business}: ${b.line}` },
  names: Array.from({ length: NAME_COUNT }, (_v, i) => ({
    en: `Stand-in name ${i + 1}`, ar: `Stand-in name ${i + 1}`,
    why: { en: "Placeholder until the agent writes the shortlist",
      ar: "Placeholder until the agent writes the shortlist" } })),
  ...(b.oldMark ? { rebrand: { en: `Stand-in map from ${b.oldMark}`,
    ar: `Stand-in map from ${b.oldMark}` } } : {}) });
