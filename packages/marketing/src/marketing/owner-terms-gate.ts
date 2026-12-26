// The owner-terms gate, the TypeScript copy of tools/lib/owner-terms-gate
// .mjs: the same patterns (owner-terms-table.ts is generated from it by
// tools/gen-owner-terms.mjs) and the same rules, run where order mail
// and briefs leave. A parity test holds the two to the same answers.
import prices from "../../../../org/prices.json";
import { judgeSums, theirNumbers } from "./owner-terms-figures";
import { OWNER_TERM_PATTERNS, OWNER_TERM_TEXTS } from "./owner-terms-table";

export type MarketingOwnerTermFault = {
  id: string; term: string; line: string };

const P = Object.fromEntries(Object.entries(OWNER_TERM_PATTERNS)
  .map(([k, v]) => [k, new RegExp(v.source, v.flags)])) as
  Record<string, RegExp>;
const TEXT = Object.fromEntries(OWNER_TERM_TEXTS) as Record<string, string>;
const rx = (k: string): RegExp => P[k] as RegExp;
const test = (k: string, l: string) => rx(k).test(l);

// the content packages' set prices, as org/prices.json holds them (5ca)
const SET = prices.items.filter((x) => x.price > 0
  && x.id.startsWith("social-package-"))
  .map((x) => String(x.price).replace(/(?=\d{3}$)/, ",?"));
/** Whether any price of ours is still to be named (5ca). */
export const marketingPriceUnset = (): boolean =>
  (prices.items as { price: number }[]).some((x) => x.price === 0);
export { statedSums as marketingStatedSums } from "./owner-terms-figures";
const SET_PRICES = SET.map((x) => Number(x.replace(",?", "")));
const PACKAGE_PRICE = SET.length === 0 ? /(?!)/g : new RegExp(
  `\\baed\\s*(?:${SET.join("|")})\\b|\\b(?:${SET.join("|")})`
  + "\\s*(?:aed|dirhams?)\\b", "gi");

// some match of the pattern has no negation just before it; the words
// that negated an earlier match do not count again
function plain(l: string, k: string): boolean {
  let from = 0;
  const re = rx(k);
  for (const m of l.matchAll(new RegExp(re.source, `${re.flags}g`))) {
    const at = m.index ?? 0;
    const before = l.slice(Math.max(from, at - 45), at) + m[0];
    if (!(test("NEG_EN", before) || test("NEG_AR", before))) return true;
    from = at + m[0].length;
  }
  return false;
}

const postFault = (l: string) => plain(l, "POST");
const vatFault = (l: string) => test("VAT", l) && plain(l, "VAT_FACT");
const quoteFault = (l: string) => plain(l, "QUOTE");
const aiFault = (l: string) => test("AI", l) && !test("AI_OK", l);
const hostFault = (l: string) => test("HOST", l) && test("HOST_OFFER", l)
  && !test("NO_HOST", l);
const unset = (l: string) =>
  test("UNSET", l.replace(rx("HARAKAT"), ""));
function priceFault(l: string): boolean {
  const honest = unset(l);
  // beside "not set yet" no "not" before it excuses anything
  if (test("FREE", l) || test("PROMISE", l)) return true;
  if (honest ? test("DISCOUNT", l) : plain(l, "DISCOUNT")) return true;
  if (test("HINT", l)
    || (!honest && test("MONEY", l) && test("HEDGE", l))) {
    return true;
  }
  if (!test("TOPIC", l)) return false;
  const rest = test("PACKAGE_WORD", l)
    ? l.replace(PACKAGE_PRICE, "") : l;
  return test("COME_BACK", l) || (honest ? test("FIGURE", rest)
    : plain(rest, "FIGURE"));
}

function brandFaults(l: string): string[] {
  const out: string[] = [];
  if (test("TRANSLIT", l)) out.push("4pu");
  for (const m of l.matchAll(rx("BRAND"))) {
    const rest = l.slice((m.index ?? 0) + m[0].length);
    if (m[0] !== "MubinFlow" || !/^ - [A-Z]/.test(rest)) out.push("4sv");
  }
  return out;
}

const TERMS: [string, (l: string) => boolean][] = [["4gl", postFault],
  ["4qq/4qy", priceFault], ["4ru", vatFault], ["4qt", hostFault],
  ["4rq", quoteFault], ["4kl", aiFault]];

/** The lines of a draft, split again at the end of a sentence. */
export const marketingOwnerTermLines = (text: string): string[] => text
  .split(/\n+/).flatMap((l) => l.split(/(?<=[.!?؟])\s+/))
  .filter((l) => l.trim().length > 0);

/** Every fault of a text; `ids` limits the terms checked. */
export function marketingOwnerTermFaults(text: string, ids?: string[],
  theirs?: readonly string[], mail = false): MarketingOwnerTermFault[] {
  const out: MarketingOwnerTermFault[] = [];
  const hit = (id: string, line: string) => out.push({ id,
    term: TEXT[id] ?? id, line: line.trim() });
  const lines = marketingOwnerTermLines(text);
  // no promise to come back with a price said in the next sentence
  const waiting = lines.some(unset);
  const known = theirs && theirNumbers(theirs);
  for (const raw of lines) {
    // in an agent's message a sum not the client's own is ours (5ca)
    const sums = known && judgeSums(raw, known, SET_PRICES, mail);
    const line = sums && !sums.left ? sums.rest : raw;
    if (sums?.left && !priceFault(line)) hit("4qq/4qy", raw);
    if (waiting && test("COME_BACK", line) && !priceFault(line)) {
      hit("4qq/4qy", line);
    }
    for (const [id, f] of TERMS) if (f(line)) hit(id, line);
    for (const id of new Set(brandFaults(line))) hit(id, line);
  }
  return ids ? out.filter((f) => ids.includes(f.id)) : out;
}

const BRAND_IDS = ["4sv", "4pu"];
const PUBLIC = ["post-copy", "page-text"];
const AGENCY = ["reply", "brief", "mail"];
const POSTS = ["scheduling", "campaigns", "organic-social", "paid",
  "paid-social", "paid-search", "social-content", "social-campaigns"];
const posts = (service: string) => service !== ""
  && service.split(",").every((s) => POSTS.includes(s));

/** The visible words of a page: tags, scripts and styles removed. */
export const marketingOwnerTermVisible = (html: string): string => html
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
  .replace(/<[^>]+>/g, "\n").replace(/&nbsp;/g, " ");

/** The faults of a client-facing text read at `where`: 'reply', 'brief',
 * 'mail' or 'mail:<service>' (agency voice), 'post-copy' or 'page-text'
 * (the client's voice). An unknown place throws. */
export function marketingOwnerTermClientFaults(text: string, where: string,
  theirs: readonly string[] = [],
  own = false): MarketingOwnerTermFault[] {
  const [kind = "", service = ""] = where.split(":");
  if (PUBLIC.includes(kind)) {
    // a client's piece is the client's voice; ours keeps the brand terms
    if (!own) return [];
    const t = kind === "page-text" ? marketingOwnerTermVisible(text) : text;
    return marketingOwnerTermFaults(t, BRAND_IDS);
  }
  if (!AGENCY.includes(kind)) throw new Error(`no such place: ${where}`);
  // what the agency writes to a client: a sum there is judged (5ca)
  const f = marketingOwnerTermFaults(text, undefined,
    ["reply", "brief", "mail"].includes(kind) ? theirs : undefined,
    kind === "mail");
  return posts(service) ? f.filter((x) => x.id !== "4gl") : f;
}

/** The faults as one sentence, or null when the text keeps the terms. */
export function marketingOwnerTermProblem(text: string, where: string,
  theirs?: readonly string[]): string | null {
  const f = marketingOwnerTermClientFaults(text, where, theirs);
  return f.length === 0 ? null : f.map((x) =>
    `${x.id} (${x.term}): "${x.line}"`).join("; ");
}
