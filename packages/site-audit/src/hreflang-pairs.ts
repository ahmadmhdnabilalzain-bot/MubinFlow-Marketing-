// English and Arabic pairs: the hreflang set of each page checked
// against the pages the crawl read. Rules follow Google Search
// Central, "Tell Google about localized versions of your page": a
// language code (ISO 639-1) with an optional region (ISO 3166-1), each
// version lists itself and all others, versions link back, and
// x-default names the fallback.
import { keyOf } from "./site";
import type { Facts } from "./types";

export type PairKind = "code" | "no-self" | "no-return" | "no-x-default"
  | "lang-mismatch" | "canonical-clash" | "unread-target";

export interface PairIssue { kind: PairKind; page: string; text: string }

const LANGS = new Set(("aa ab af ak am an ar as av ay az ba be bg bh bi bm "
  + "bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et "
  + "eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz "
  + "ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks "
  + "ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my "
  + "na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm "
  + "rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta "
  + "te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh "
  + "yi yo za zh zu").split(" "));
/** Region mistakes seen often: the code people write, the right one. */
const REGION_FIX: Record<string, string> = { uk: "GB", uae: "AE",
  ksa: "SA", eu: "(no region: use the language alone)" };
const SHAPE = /^([a-z]{2,3})(?:-([a-z]{2}|\d{3}|[a-z]{4}))?$/i;

/** Why a code is wrong, or null if it is a valid shape and language. */
export function codeProblem(code: string): string | null {
  if (code.toLowerCase() === "x-default") return null;
  const m = SHAPE.exec(code);
  if (m === null) return code.includes("_")
    ? `"${code}" uses an underscore; use a hyphen, as in en-GB`
    : `"${code}" is not a language code like en or ar-AE`;
  const lang = (m[1] as string).toLowerCase();
  if (!LANGS.has(lang)) return `"${lang}" is not an ISO 639-1 language`;
  const fix = REGION_FIX[(m[2] ?? "").toLowerCase()];
  if (fix !== undefined) return `region "${m[2]}" is wrong; use ${fix}`;
  return null;
}

const langOf = (l: string | null) => (l ?? "").toLowerCase().split("-")[0];

function one(p: Facts, by: Map<string, Facts>, out: PairIssue[]): void {
  const add = (kind: PairKind, text: string) =>
    out.push({ kind, page: p.finalUrl, text });
  const self = keyOf(p.finalUrl);
  for (const a of p.alternates) {
    const why = codeProblem(a.lang);
    if (why !== null) add("code", why);
  }
  if (!p.alternates.some((a) => keyOf(a.href) === self)) add("no-self",
    "the page does not list itself among its versions");
  const langs = [langOf(p.lang), ...p.alternates.map((a) => langOf(a.lang))];
  if (langs.includes("en") && langs.includes("ar")
    && !p.alternates.some((a) => a.lang.toLowerCase() === "x-default")) {
    add("no-x-default", "an English and Arabic set has no x-default");
  }
  if (p.canonical !== null && keyOf(p.canonical) !== self) add(
    "canonical-clash", "the canonical points elsewhere, so search "
    + "engines may ignore this page's hreflang");
  for (const a of p.alternates) target(p, a, by, add);
}

function target(p: Facts, a: Facts["alternates"][number],
  by: Map<string, Facts>, add: (k: PairKind, t: string) => void): void {
  const k = keyOf(a.href);
  if (k === keyOf(p.finalUrl) || a.lang.toLowerCase() === "x-default") {
    return;
  }
  const t = by.get(k);
  if (t === undefined) return add("unread-target",
    `${a.href} (${a.lang}) was not read, so its return link is unchecked`);
  if (!t.alternates.some((b) => keyOf(b.href) === keyOf(p.finalUrl))) add(
    "no-return", `${a.href} (${a.lang}) does not link back`);
  const want = langOf(a.lang);
  if (t.lang !== null && want !== "" && langOf(t.lang) !== want) add(
    "lang-mismatch", `${a.href} is declared ${a.lang} but its html `
    + `lang is "${t.lang}"`);
}

/** Every fault in the hreflang sets of the pages read. */
export function checkPairs(pages: Facts[]): PairIssue[] {
  const by = new Map(pages.map((p) => [keyOf(p.finalUrl), p]));
  const out: PairIssue[] = [];
  for (const p of pages) if (p.alternates.length > 0) one(p, by, out);
  return out;
}
