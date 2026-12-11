// Reads one AI answer: is the brand named, in what place among the
// brands named, which rivals appear, which sources are cited. Plain
// text matching on the Arabic-normalised form of both sides, so
// vowel marks, hamza forms and tatweel do not hide a name. An Arabic
// name also matches with one attached prefix (و ب ل ك ف, ال, وال, بال,
// لل); a suffix form is not matched, so such a mention is missed, and
// the figure is a floor, not a count (skills/ai-search/measurement.md,
// read 2026-12-10: answers vary, figures are ranges).
import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingCarriesArabic } from "./arabic-normalise";
import type {
  MarketingAiAnswerClient, MarketingAiRead, MarketingAiSource,
} from "./ai-answer-types";

const PREFIXES = new Set(["", "و", "ب", "ل", "ك", "ف", "ال", "وال",
  "بال", "لل", "فال", "كال"]);

/** Index of the first whole-word match of `name` in `hay`, or -1. */
function firstIndex(hay: string, name: string): number {
  if (name === "") return -1;
  const arabic = marketingCarriesArabic(name);
  let from = 0;
  for (;;) {
    const i = hay.indexOf(name, from);
    if (i < 0) return -1;
    const after = hay[i + name.length];
    const before = hay.slice(0, i);
    const token = before.slice(before.lastIndexOf(" ") + 1);
    const startOk = before === "" || before.endsWith(" ")
      || (arabic && PREFIXES.has(token));
    if (startOk && (after === undefined || after === " ")) return i;
    from = i + 1;
  }
}

function earliest(hay: string, names: readonly string[]): number {
  let best = -1;
  for (const n of names) {
    const i = firstIndex(hay, marketingArabicNormalise(n));
    if (i >= 0 && (best < 0 || i < best)) best = i;
  }
  return best;
}

const URL_RE = /https?:\/\/[^\s<>"')\]،؛]+/giu;

/** Sources: the product's own list plus links written in the answer;
 * a link that does not parse is dropped; one entry per address. */
export function marketingAiSources(
  answer: string, listed: readonly string[] | undefined,
  ownDomains: readonly string[],
): MarketingAiSource[] {
  const found = [...(listed ?? []), ...(answer.match(URL_RE) ?? [])];
  const seen = new Set<string>();
  const out: MarketingAiSource[] = [];
  for (const raw of found) {
    const url = raw.replace(/[.,;:!?]+$/u, "");
    let host: string;
    try { host = new URL(url).hostname.toLowerCase(); } catch { continue; }
    if (!host.includes(".") || seen.has(url)) continue;
    seen.add(url);
    const domain = host.replace(/^www\./u, "");
    out.push({ url, domain, own: ownDomains.some((d) =>
      domain === d || domain.endsWith(`.${d}`)) });
  }
  return out;
}

/** What one answer shows about the client. */
export function marketingAiRead(
  client: MarketingAiAnswerClient, answer: string,
  listed?: readonly string[],
): MarketingAiRead {
  const hay = marketingArabicNormalise(answer);
  const brandAt = earliest(hay, client.brand);
  const rivals = client.competitors
    .map((c) => ({ name: c.name, at: earliest(hay, [c.name, ...c.aliases]) }))
    .filter((c) => c.at >= 0);
  const places = [...rivals.map((r) => r.at),
    ...(brandAt >= 0 ? [brandAt] : [])].sort((a, b) => a - b);
  const sources = marketingAiSources(answer, listed, client.ownDomains);
  return {
    named: brandAt >= 0,
    position: brandAt >= 0 ? places.indexOf(brandAt) + 1 : null,
    brandsNamed: places.length,
    competitors: rivals.sort((a, b) => a.at - b.at).map((r) => r.name),
    sources,
    ownCited: sources.some((s) => s.own),
  };
}
