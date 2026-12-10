import { marketingCopyFault } from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";
import { marketingTextDigitsFor } from "./arabic-text-brand";
import type {
  MarketingTextBrand, MarketingTextNumberKind,
} from "./arabic-text-brand";

const D = "[0-9\\u0660-\\u0669\\u06F0-\\u06F9]";
const NUMBER = new RegExp(
  `[+]?${D}+(?:[.,/:\\u066B\\u066C\\u060C-]${D}+)*`, "gu");
const CURRENCY = /^\s*(?:AED|Dhs?|د\.إ|درهم|دراهم|ريال|دينار)/iu;
const CURRENCY_BEFORE = /(?:AED|Dhs?|د\.إ|\$|€|£)\s*$/iu;
const PERCENT = /^\s*(?:%|٪|بالمئة|بالمائة|في المئة)/u;
const MONTH = new RegExp("يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|"
  + "يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|january|february|march|"
  + "april|may|june|july|august|september|october|november|december",
"iu");

const NOT_DIGIT = /[^0-9\u0660-\u0669\u06F0-\u06F9]/g;
const setOf = (ch: string) => ch <= "9" ? "western"
  : ch <= "٩" ? "arabic-indic" : "persian";
const val = (c: string) => c.charCodeAt(0)
  - (setOf(c) === "western" ? 48 : setOf(c) === "arabic-indic" ? 0x660
    : 0x6f0);
const convert = (s: string, to: "western" | "arabic-indic") =>
  s.replace(new RegExp(D, "g"), (c) => to === "western" ? String(val(c))
    : String.fromCharCode(0x660 + val(c)));

/** A number joined to Latin letters or sitting in a link or tag is
 * part of a name, not a figure. */
function isName(text: string, from: number, to: number): boolean {
  const before = text.slice(0, from);
  return /[A-Za-z][-_.]?$/.test(before) || /^[A-Za-z]/.test(text.slice(to))
    || /(?:https?:\/\/|www\.)\S*$|[#@]\S*$|\S@\S*$/.test(before);
}

/** What kind of number this is, by its shape and what stands beside
 * it. */
export function marketingTextNumberKind(text: string, from: number,
  to: number): MarketingTextNumberKind {
  const num = text.slice(from, to);
  const after = text.slice(to, to + 12);
  const before = text.slice(Math.max(0, from - 12), from);
  const digits = num.replace(NOT_DIGIT, "");
  if (PERCENT.test(after)) return "percent";
  if (/^\+/.test(num) || /^(?:00)?971/.test(digits)
    || (/^0\d{8,10}$/.test(convert(digits, "western")))) return "phone";
  if (/[/-]/.test(num) && /^\D*\d{1,4}\D\d{1,2}\D\d{1,4}\D*$/.test(
    convert(num, "western"))) return "date";
  if (MONTH.test(before.slice(-10)) || MONTH.test(after.slice(0, 10))) {
    return "date";
  }
  if (CURRENCY_BEFORE.test(before) || CURRENCY.test(after)) return "price";
  return "general";
}

/** Numbers written in digits the brand sheet does not ask for, for the
 * kind of number each is: price, date, phone, percent or general.
 * Persian digits and numbers mixing two sets are always faults. Each
 * fault carries its place and the same number in the right digits. */
export function marketingTextNumerals(text: string,
  brand: MarketingTextBrand): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  for (const m of text.matchAll(NUMBER)) {
    const [from, to] = [m.index!, m.index! + m[0].length];
    if (isName(text, from, to)) continue;
    const kind = marketingTextNumberKind(text, from, to);
    const want = marketingTextDigitsFor(brand, kind);
    const sets = new Set([...m[0].replace(NOT_DIGIT, "")].map(setOf));
    const only = sets.size === 1 ? [...sets][0] : null;
    if (only === want) continue;
    const why = sets.size > 1 ? "mixes two kinds of digit"
      : only === "persian" ? "is in Persian digits"
      : `is in ${only === "western" ? "Western" : "Arabic-Indic"} digits`;
    out.push(marketingCopyFault(text, `numerals-${kind}`, "fault", from,
      to, `the ${kind} figure ${m[0]} ${why}; the brand sheet asks for `
      + `${want === "western" ? "Western" : "Arabic-Indic"} digits`,
      convert(m[0], want)));
  }
  return out;
}
