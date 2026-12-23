// The faults of a piece that code can count (LEDGER 4oh), in English and
// in Arabic (MSA): buzzwords, headline length, passive calls to action,
// focal points above the fold, and numbers the brief does not hold. The
// judge's own reading of these is never used; the judge is told the
// counts and may not change them.

import rubric from "../../../org/cd-rubric.json";

/** A headline of this many words or more fails the piece. */
export const MARKETING_CD_HEADLINE_FAIL: number = rubric.headlineFail;
/** More focal points than this above the fold cost points. */
export const MARKETING_CD_FOCAL_MAX: number = rubric.focalMax;
/** A picture is a focal point when it fills this share of the screen. */
export const MARKETING_CD_FOCAL_SHARE: number = rubric.focalShare;

const MARKS = /[\u064B-\u065F\u0670\u0640]/g;
const INDIC = /[\u0660-\u0669\u06F0-\u06F9]/g;

/** Lower case, no Arabic marks or tatweel, one form of alef and yaa,
 * hyphens as spaces. The lists below are normalised the same way. */
export const marketingCdNorm = (s: string): string => s.normalize("NFKC")
  .toLowerCase().replace(MARKS, "").replace(/[أإآٱ]/g, "ا")
  .replace(/ى/g, "ي").replace(/[-\u2010-\u2015]/g, " ");

const BUZZ_EN = ["innovative", "innovatively", "innovation", "seamless",
  "seamlessly", "empower", "empowers", "empowered", "empowering",
  "empowerment", "cutting edge", "leverage", "leverages", "leveraged",
  "leveraging", "synergy", "synergies", "revolutionary", "game changing",
  "game changer", "next generation", "world class", "state of the art",
  "best in class", "holistic", "turnkey"];
const BUZZ_AR = ["مبتكر", "مبتكرة", "مبتكرين", "ابتكاري", "ابتكارية",
  "ابتكار", "ابتكارات", "سلس", "سلسة", "سلاسة", "تمكين", "تمكينية",
  "متطور", "متطورة", "رائد في", "رائدة في", "احدث التقنيات",
  "احدث التكنولوجيا", "تسخير", "الاستفادة القصوى", "تآزر", "تضافر",
  "سينرجي", "ثوري", "ثورية", "عالمي المستوى", "شامل ومتكامل"];

const PASSIVE_EN = ["learn more", "submit", "click here", "read more",
  "find out more", "see more", "view more", "more info", "more "
  + "information", "tap here", "here", "go", "send", "details"];
const PASSIVE_AR = ["اعرف المزيد", "المزيد", "اقرأ المزيد", "تعرف على "
  + "المزيد", "اعرف أكثر", "للمزيد", "انقر هنا", "اضغط هنا", "إرسال",
  "أرسل", "تفاصيل أكثر", "شاهد المزيد", "اقرأ أكثر"];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PREFIX = "(?:[وبلكف]?(?:ال)?)";
const bound = (words: string[]) => new RegExp(`(?<![\\p{L}])${PREFIX}(?:`
  + `${words.map((w) => esc(marketingCdNorm(w))).join("|")})`
  + "(?![\\p{L}])", "gu");
const BUZZ = bound([...BUZZ_EN, ...BUZZ_AR]);

/** The buzzwords in a text, as written, in order. */
export function marketingCdBuzzwords(text: string): string[] {
  return [...marketingCdNorm(text).matchAll(BUZZ)].map((m) => m[0]);
}

/** The words of a headline: groups of letters or digits, a hyphenated
 * word counted once; marks and symbols do not count. */
export function marketingCdWords(text: string): number {
  return text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

const bare = (s: string) => marketingCdNorm(s).replace(
  /^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, "").replace(/\s+/g, " ");
const PASSIVE = new Set([...PASSIVE_EN, ...PASSIVE_AR].map(bare));

/** The call-to-action labels that name no action (Learn more, Submit,
 * Click here, and their Arabic equivalents), as written. */
export const marketingCdPassive = (labels: string[]): string[] =>
  labels.filter((l) => PASSIVE.has(bare(l)));

/** The numbers in a text as plain digits: Arabic-Indic digits read as
 * ours, separators of thousands removed, a decimal point kept. */
export function marketingCdNumbers(text: string): string[] {
  const plain = text.normalize("NFKC").replace(INDIC, (d) =>
    String(d.charCodeAt(0) & 0xf)).replace(/[\u066C\u060C]/g, ",")
    .replace(/\u066B/g, ".");
  // a comma groups thousands only before three digits; else it lists
  return [...plain.matchAll(/\d+(?:,\d{3}(?!\d))*(?:\.\d+)?/g)].map((m) =>
    m[0].replace(/,/g, "").replace(/^0+(?=\d)/, ""));
}

/** The numbers in the copy that no text of the brief holds: invented
 * results, each of which fails the piece. */
export function marketingCdInvented(copy: string[],
  brief: string[]): string[] {
  const held = new Set(brief.flatMap(marketingCdNumbers));
  return [...new Set(copy.flatMap(marketingCdNumbers))].filter(
    (n) => !held.has(n));
}

export type MarketingCdBox = { x: number; y: number; w: number; h: number };
export type MarketingCdView = { viewport: { w: number; h: number };
  sections: { box: MarketingCdBox; heading: string; buttons: string[];
    images: { box: MarketingCdBox }[] }[] };
export type MarketingCdFocal = { count: number; headline: number;
  pictures: number; action: number };

/** The focal points above the fold of a capture's view: the headline
 * (one), each picture filling a tenth of the screen or more, and the
 * action (one, however many buttons). */
export function marketingCdFocal(view: MarketingCdView): MarketingCdFocal {
  const { w, h } = view.viewport;
  const above = view.sections.filter((s) => s.box.y < h);
  const shown = (b: MarketingCdBox) => Math.max(0, Math.min(b.x + b.w, w)
    - Math.max(b.x, 0)) * Math.max(0, Math.min(b.y + b.h, h)
    - Math.max(b.y, 0));
  const pictures = above.flatMap((s) => s.images).filter((i) =>
    shown(i.box) >= MARKETING_CD_FOCAL_SHARE * w * h).length;
  const headline = above.some((s) => s.heading.trim() !== "") ? 1 : 0;
  const action = above.some((s) => s.buttons.length > 0) ? 1 : 0;
  return { count: headline + pictures + action, headline, pictures,
    action };
}
