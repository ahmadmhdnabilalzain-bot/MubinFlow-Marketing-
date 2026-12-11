// Redirect mapper for a site move: each old address gets the best new
// address, by path and by what the page says, with a confidence. It
// proposes; a person reads the "low" and "none" rows before launch.
import { checkRules, type RuleIssue } from "./redirects";
import { cosine, idfOf, pathParts, pathScore, words, type Idf }
  from "./similarity";

export interface Profile { url: string; title?: string; h1?: string;
  text?: string }

export type Band = "exact" | "high" | "medium" | "low" | "none";

export interface Mapping { from: string; to: string | null;
  confidence: number; band: Band; why: string;
  alternatives: { to: string; confidence: number }[] }

export interface MoveOptions {
  /** Share of the score from the path (0 to 1); default 0.5. */
  pathWeight?: number;
}

interface Doc { p: Profile; path: string; tokens: string[] }

const doc = (p: Profile): Doc => ({ p, path: new URL(p.url).pathname
  + new URL(p.url).search, tokens: words(`${p.title ?? ""} ${p.h1 ?? ""} `
  + `${p.h1 ?? ""} ${p.text ?? ""}`) });

const hasText = (d: Doc) => d.tokens.length >= 3;

function langPenalty(a: string, b: string, x: Doc, y: Doc): number {
  const la = pathParts(a).lang, lb = pathParts(b).lang;
  const ar = (d: Doc) => /[؀-ۿ]/.test(d.tokens.join(""));
  const sameScript = !hasText(x) || !hasText(y) || ar(x) === ar(y);
  return (la ?? "") === (lb ?? "") && sameScript ? 1 : 0.5;
}

function score(x: Doc, y: Doc, idf: Idf, w: number): number {
  const ps = pathScore(x.path, y.path);
  const both = hasText(x) && hasText(y);
  const cs = both ? cosine(x.tokens, y.tokens, idf) : 0;
  const raw = both ? w * ps + (1 - w) * cs : Math.min(ps, 0.8);
  const exact = ps === 1 && (!both || cs >= 0.3) ? 0.95 + 0.05 * cs : 0;
  return Math.min(1, Math.max(raw, exact)) * langPenalty(x.path,
    y.path, x, y);
}

function band(c: number, exactPath: boolean): Band {
  if (c >= 0.95 && exactPath) return "exact";
  return c >= 0.8 ? "high" : c >= 0.55 ? "medium" : c >= 0.3 ? "low"
    : "none";
}

function why(b: Band, x: Doc, y: Doc | undefined): string {
  if (y === undefined || b === "none") return "no close match; send to "
    + "the nearest section page or the home page, by hand";
  const same = pathScore(x.path, y.path) === 1;
  return same ? "same path, content agrees"
    : `best match by path and content: ${pathParts(y.path).slug}`;
}

/** The best new address for each old one, most confident first. */
export function mapMove(olds: Profile[], news: Profile[],
  o: MoveOptions = {}): Mapping[] {
  const w = o.pathWeight ?? 0.5;
  const nd = news.map(doc);
  const idf = idfOf(nd.map((d) => d.tokens));
  const out = olds.map((p): Mapping => {
    const x = doc(p);
    const ranked = nd.map((y) => ({ y, c: score(x, y, idf, w) }))
      .sort((a, b) => b.c - a.c || a.y.p.url.localeCompare(b.y.p.url));
    const top = ranked[0];
    const c = top ? Math.round(top.c * 100) / 100 : 0;
    const b = band(c, top ? pathScore(x.path, top.y.path) === 1 : false);
    return { from: p.url, to: b === "none" ? null : top?.y.p.url ?? null,
      confidence: c, band: b, why: why(b, x, top?.y),
      alternatives: ranked.slice(1, 3).filter((r) => r.c >= 0.3)
        .map((r) => ({ to: r.y.p.url,
          confidence: Math.round(r.c * 100) / 100 })) };
  });
  return out.sort((a, b) => b.confidence - a.confidence
    || a.from.localeCompare(b.from));
}

/** The rules to load: matches above "none", checked as a graph. The
 *  new site's own addresses are not sources, so chains cannot form
 *  unless an old address is also a new one. */
export function toRules(ms: Mapping[]): { rules: { from: string;
  to: string }[]; issues: RuleIssue[]; review: Mapping[] } {
  const rules = ms.filter((m) => m.to !== null && m.from !== m.to)
    .map((m) => ({ from: m.from, to: m.to as string }));
  return { rules, issues: checkRules(rules),
    review: ms.filter((m) => m.band === "low" || m.band === "none") };
}
