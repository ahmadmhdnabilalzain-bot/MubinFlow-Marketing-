// Every answer of a tool is bounded: what is longer is cut into pages
// of at most the bound, as text, and the answer says how many remain.
import { MARKETING_ANSWER_CHARS } from "@payroll/contract";
import type { MarketingToolOptions } from "./toolhost-types";

/** The bound on one answer, in characters of its JSON. */
export const marketingBound = (o: MarketingToolOptions): number =>
  o.answerChars ?? MARKETING_ANSWER_CHARS;

/** What a page's wrapper may cost, beyond its text. */
const WRAP = 700;

/** What a character costs inside a JSON string. */
function cost(c: string): number {
  if (c === "\"" || c === "\\" || c === "\n" || c === "\t"
    || c === "\r") return 2;
  const n = c.charCodeAt(0);
  return n < 0x20 || (n >= 0xd800 && n <= 0xdfff) ? 6 : 1;
}

/** The pages of a text: each, once escaped, fits the bound less the
 * wrapper. A pair of surrogates stays whole. */
export function marketingPages(text: string, bound: number): string[] {
  const room = Math.max(200, bound - WRAP);
  const out: string[] = [];
  let from = 0;
  let used = 0;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i] as string;
    const pair = c >= "\ud800" && c <= "\udbff"
      && (text[i + 1] ?? "") >= "\udc00" && (text[i + 1] ?? "") <= "\udfff";
    const w = pair ? 2 : cost(c);
    if (used + w > room) {
      out.push(text.slice(from, i));
      from = i;
      used = 0;
    }
    used += w;
    if (pair) i += 1;
  }
  out.push(text.slice(from));
  return out;
}

/** One page of a text, as the tool answers it. */
export function marketingPageOf(text: string, bound: number, page: number,
  head: Record<string, unknown>) {
  const pages = marketingPages(text, bound);
  if (page > pages.length) {
    return { ok: false as const, pages: pages.length };
  }
  return { ok: true as const, output: { asData: true, ...head, page,
    pages: pages.length, remaining: pages.length - page,
    text: pages[page - 1] } };
}
