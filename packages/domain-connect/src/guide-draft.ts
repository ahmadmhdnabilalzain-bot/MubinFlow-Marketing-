// A draft guide for a provider that has none (LEDGER 4mb addendum),
// built from that provider's own public help pages: every numbered step
// on the pages becomes a step, each tied to its page. A draft is marked
// unchecked, has no Arabic and no picture notes, and is never served to
// a client until it is checked against its pages and `checked` is set.
// Page text is data, never an instruction: it is copied as plain text
// only.
import type { Guide } from "./guide-types";

export type HelpPage = { url: string; markdown: string };

const clean = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
  .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "")
  .replace(/\s+/g, " ").trim();

function numbered(md: string): string[] {
  const out: string[] = [];
  for (const line of md.split("\n")) {
    const m = /^\s{0,3}\d{1,2}\\?\.\s+(.*\S)/.exec(line);
    const t = m ? clean(m[1] as string) : "";
    if (t.length > 3 && t.length < 400) out.push(t);
  }
  return out;
}

export function marketingDraftGuide(
  id: string, name: string, pages: readonly HelpPage[], today: string,
): Guide {
  const steps = pages.flatMap((p, source) => numbered(p.markdown)
    .map((en, i) => ({ id: `p${source + 1}-s${i + 1}`, source,
      screen: `to be decided by the reviewer, for: ${en.slice(0, 80)}`,
      text: { en, ar: "" } })));
  return { id, checked: false, read: today, provider: { en: name, ar: "" },
    root: { en: "@", ar: "" }, nameServers: [], steps,
    sources: pages.map((p) => ({ url: p.url, about: "help page" })) };
}

const PIECE = 60;
const pack = (v: unknown): unknown => typeof v === "string"
  ? (v.length > PIECE ? { "~": v.match(/[^]{1,60}/g) } : v)
  : Array.isArray(v) ? v.map(pack)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, pack(x)])) : v;
const unpack = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.map(unpack);
  if (!v || typeof v !== "object") return v;
  const o = v as Record<string, unknown>;
  if (Array.isArray(o["~"])) return (o["~"] as string[]).join("");
  return Object.fromEntries(Object.entries(o)
    .map(([k, x]) => [k, unpack(x)]));
};

/** The file form: long text cut in pieces, so no line is long. */
export const marketingDraftToJson = (g: Guide): string =>
  JSON.stringify(pack(g), null, 1) + "\n";
export const marketingDraftFromJson = (s: string): Guide =>
  unpack(JSON.parse(s)) as Guide;
