// Extra facts from one page for the conversion, other-engine and store
// checks. Read from markup only: nothing is run, and what the page
// says is data. Position is the order of elements in the body, an
// estimate of "above the fold"; the browser step measures real layout.
import type { parseHTML } from "linkedom";
import type { Extras } from "./types";

type Doc = ReturnType<typeof parseHTML>["document"];

const ACTION = new RegExp("book|buy|order|shop|quote|call|enquir|inquir|"
  + "get started|sign up|add to (cart|bag)|whatsapp|request|"
  + "احجز|اطلب|اشتر|تسوق|اتصل|تواصل|ابدأ|سجل|عرض سعر|أضف إلى", "i");
const ACTION_HREF = /^tel:|wa\.me|whatsapp\.com/i;
const BUY = /add to (cart|bag|basket)|buy now|أضف إلى السلة|اشتر الآن/i;
const PRICE = new RegExp("(?:aed|dhs?|د\\.إ|درهم)\\s*([0-9][0-9,]*"
  + "(?:\\.[0-9]+)?)|([0-9][0-9,]*(?:\\.[0-9]+)?)\\s*(?:aed|dhs?|"
  + "د\\.إ|درهم)", "gi");

const TRUST: [string, RegExp][] = [
  ["reviews", /\brated\b|reviews?\b|testimonial|★|تقييم|آراء|مراجعات/i],
  ["licence", /licen[sc]e|licensed|رخصة|مرخص/i],
  ["guarantee", /guarantee|warranty|money.back|ضمان/i],
  ["secure", /secure (payment|checkout)|ssl|دفع آمن/i],
  ["clients", /\d+\+? (clients|customers|years)|trusted by|عملاء|سنوات/i],
];

const FIELDS = "input:not([type=hidden]):not([type=submit])"
  + ":not([type=button]):not([type=image]):not([type=checkbox])"
  + ":not([type=radio]):not([type=reset]), select, textarea";

function ctaOf(d: Doc): Extras["cta"] {
  const all = [...d.querySelectorAll("body *")];
  for (const [i, e] of all.entries()) {
    const tag = e.tagName.toLowerCase();
    const submit = tag === "input" && /submit/i.test(
      e.getAttribute("type") ?? "");
    if (tag !== "a" && tag !== "button" && !submit) continue;
    const text = (e.textContent ?? "") + " " + (e.getAttribute("value")
      ?? "");
    const href = e.getAttribute("href") ?? "";
    if (ACTION.test(text) || ACTION_HREF.test(href)) return {
      position: i + 1, element: `${tag} "${text.trim().slice(0, 40)}"` };
  }
  return null;
}

function priceNumbers(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(PRICE)) {
    const n = Number((m[1] ?? m[2] ?? "").replace(/,/g, ""));
    if (Number.isFinite(n)) out.push(n);
  }
  return out;
}

function videoOf(d: Doc): string | null {
  const f = d.querySelector("iframe[src*=\"youtube\"], "
    + "iframe[src*=\"youtu.be\"], iframe[src*=\"vimeo\"], video");
  return f === null ? null
    : (f.getAttribute("src") ?? f.tagName.toLowerCase());
}

/** Call to action, form sizes, trust kinds, scripts, video, prices. */
export function extrasOf(d: Doc, text: string, scripts: number): Extras {
  const alts = [...d.querySelectorAll("img[alt]")].map((i) =>
    i.getAttribute("alt") ?? "").join(" ");
  const all = `${text} ${alts}`;
  return { cta: ctaOf(d),
    formFields: [...d.querySelectorAll("form")].map((f) =>
      f.querySelectorAll(FIELDS).length),
    trust: TRUST.filter(([, re]) => re.test(all)).map(([k]) => k),
    scripts, msvalidate: d.querySelector(
      "meta[name=\"msvalidate.01\"]") !== null,
    video: videoOf(d), buy: BUY.test(all), prices: priceNumbers(text) };
}
