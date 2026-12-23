import type { Pattern } from "./types";

const DIAC = "[\\u064B-\\u065F\\u0670\\u0640]*";
const FOLD: Record<string, string> = {
  "أ": "[أإآا]", "إ": "[أإآا]", "آ": "[أإآا]", "ا": "[أإآا]",
  "ى": "[ىي]", "ي": "[ىي]", "ة": "[ةه]", "ه": "[ةه]",
};
const ARABIC = /[\u0621-\u064A]/;
const EN_B = "(?<![\\p{L}\\p{N}])";
const EN_A = "(?![\\p{L}\\p{N}])";
const AR_B = "(?<![\\p{L}\\p{M}])[وفبلك]?";
const AR_A = "(?![\\p{L}\\p{M}])";

export function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Arabic: fold letter variants and allow marks between letters. */
export function fuzzAr(src: string): string {
  let out = "";
  for (const ch of src) {
    if (ch === " ") out += "\\s+";
    else if (ARABIC.test(ch)) out += (FOLD[ch] ?? ch) + DIAC;
    else out += ch;
  }
  return out;
}

function fuzzEn(src: string): string {
  return src.replace(/ /g, "\\s+").replace(/'/g, "['’]");
}

const AR_DIGIT = "[0-9\\u0660-\\u0669\\u06F0-\\u06F9]";

/** An Arabic pattern also reads Arabic-Indic digits and signs. */
const arFigures = (src: string): string => src
  .replace(/\\d/g, AR_DIGIT).replace(/\\\./g, "[.\\u066B]")
  .replace(/%/g, "[%\\u066A]");

/** A plain term, its written digits read in the three digit sets. */
const arTerm = (t: string): string => t.split(/([0-9])/).map((p, i) =>
  i % 2 === 0 ? fuzzAr(esc(p)) : `[${p}${String.fromCharCode(
    0x660 + Number(p), 0x6F0 + Number(p))}]`).join("");

/** English plain terms, matched as whole words. */
export function enTerms(list: string[]): RegExp {
  const body = list.map((t) => fuzzEn(esc(t))).join("|");
  return new RegExp(`${EN_B}(?:${body})${EN_A}`, "giu");
}

/** Arabic plain terms, with one attached prefix letter allowed. */
export function arTerms(list: string[]): RegExp {
  const body = list.map((t) => arFigures(arTerm(t))).join("|");
  return new RegExp(`${AR_B}(?:${body})${AR_A}`, "gu");
}

// What Arabic writes onto a word of a claim: "and" or "so", a
// preposition with or without the article, the future "sa", and a
// pronoun, before which taa marbuta is written as taa.
const PRON = "(?:هما|هم|هن|ها|ه|كما|كم|كن|ك|نا|ني|ي)";
const LEAD = "(?<![\\p{L}\\p{M}])[وف]?";

/** A word with the ending it may carry. "Number" takes none: "our
 * number 1..." is how a phone number is given. */
function owned(w: string): string {
  if (/\d/.test(w)) return `${arTerm(w)}(?![0-9\\u0660-\\u0669])`;
  // "with your approval" is the reader's consent, not an authority's
  if (w === "رقم" || w === "بموافقة") return arTerm(w);
  if (w.endsWith("ة")) {
    return `${arTerm(w.slice(0, -1))}(?:${fuzzAr("ة")}|ت${DIAC}${PRON})`;
  }
  if (w.endsWith("ء")) return `${arTerm(w.slice(0, -1))}(?:ء|[ئؤء]${PRON})`;
  return `${arTerm(w)}(?:${PRON})?`;
}

/** The first word of a claim, with what is written before it. */
function opening(w: string, alone: boolean): string {
  if (w.startsWith("ال")) {
    const full = `(?:[بك]?ال|لل)${arTerm(w.slice(2))}`;
    return alone ? full : `(?:${full}|[بلك]?${owned(w.slice(2))})`;
  }
  const verb = /^[يت]/.test(w) ? "س?" : "";
  // "al-mu'tamad" is "the version in use", not a claim of approval
  const article = /^معتمدة?$/.test(w) ? "" : "[بك]?ال|لل|";
  return `(?:${article}[بلك])?${verb}${owned(w)}`;
}

// "who" or "how it processes them" (a privacy page), not a cure
const PROCESSING = "(?!(?<=(?:من|كيف)\\s{1,3})[يت]عالجها(?![\\p{L}\\p{M}]))";

/** Arabic claim terms, found with prefixes, article and pronouns. */
export function arClaims(list: string[]): RegExp {
  const body = list.map((t) => {
    const [first, ...rest] = t.split(" ") as [string, ...string[]];
    const after = rest.map((w) => `(?:ال)?${owned(w.replace(/^ال/, ""))}`);
    return [opening(first, rest.length === 0), ...after].join("\\s+");
  }).join("|");
  return new RegExp(
    `${PROCESSING}${LEAD}(?:${arFigures(body)})${AR_A}`, "gu");
}

/** English shape written as a regex source (spaces match any gap). */
export function enx(src: string): RegExp {
  return new RegExp(fuzzEn(src), "giu");
}

/** Arabic shape written as a regex source. */
export function arx(src: string): RegExp {
  return new RegExp(arFigures(fuzzAr(src)), "gu");
}

export function pat(re: RegExp, why: string): Pattern {
  return { re, why };
}

export function hasArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function countWords(text: string): number {
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu) ?? []).length;
}
