// A client's testimonial or result is filed only in the form the chat
// asks for: "words" - Name (agreed). What is filed is read back, and
// what is not filed is asked for, so nothing is dropped unsaid. The
// form is the one tools/lib/web-facts.mjs reads.
import { marketingClientBoth, marketingClientLine } from "@payroll/contract";

// "words" - Name (agreed)
const QUOTED = new RegExp('["“«]([^"“”«»]{3,400})["”»]\\s*[-–—,]\\s*'
  + '([^()"“”«»;؛\\n]{2,60}?)\\s*\\(\\s*(?:agreed|وافق|وافقت|موافق)'
  + '[^)]*\\)', 'gi');
const HAS_QUOTE = /["“«][^"“”«»]{3,400}["”»]/;
const HAS_NAME = /["”»]\s*[-–—,]\s*[^\s()]/;
const NONE = /^(none|no|nothing|n\/a|لا|لا يوجد|لا شيء)\s*[.!]?$/i;

export type MarketingTestimonialsRead = {
  filed: { quote: string; by: string }[];
  left: { text: string; needs: "quote" | "name" | "agreed" }[];
};

export function marketingTestimonialsRead(value: string):
  MarketingTestimonialsRead {
  const filed = [...value.matchAll(QUOTED)].map((m) => ({
    quote: (m[1] as string).trim(), by: (m[2] as string).trim() }));
  const left = value.replace(QUOTED, "").split(/[;؛\n]/)
    .map((s) => s.trim()).filter((s) => s !== "" && !NONE.test(s))
    .map((text) => ({ text, needs: !HAS_QUOTE.test(text) ? "quote" as const
      : !HAS_NAME.test(text) ? "name" as const : "agreed" as const }));
  return { filed, left };
}

const line = (id: string, vars: Record<string, string> = {}) =>
  marketingClientBoth(marketingClientLine(`testimonial.${id}`, vars));

/** What the chat says of an answer it recorded, or "" for a "none". */
export function marketingTestimonialsSaid(value: string): string {
  const { filed, left } = marketingTestimonialsRead(value);
  if (filed.length === 0 && left.length === 0) return "";
  const said = filed.length === 0 ? [line("none")] : [line("filed", {
    list: filed.map((f) => `"${f.quote}" - ${f.by}`).join("; ") })];
  for (const l of left) said.push(line(l.needs, { text: l.text }));
  if (left.length > 0) said.push(line("form"));
  return said.join("\n");
}
