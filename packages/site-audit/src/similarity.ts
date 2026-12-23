// Text and path similarity for the redirect mapper. Plain word
// counts weighted by how rare a word is on the new site; Arabic and
// Latin words both count; marks and tatweel are stripped first.
const MARKS = /[ً-ٰٟـ]/g;
const STOP = new Set(("the and for with from that this you your are our "
  + "has have was not but can all any more about page home click here "
  + "read").split(" "));

/** Words of a text: lower case, no Arabic marks, 3+ letters (Arabic 2+). */
export function words(s: string): string[] {
  const t = s.toLowerCase().replace(MARKS, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  const out: string[] = [];
  for (const w of t.match(/[\p{L}\p{N}]+/gu) ?? []) {
    const ar = /[؀-ۿ]/.test(w);
    if (w.length >= (ar ? 2 : 3) && !STOP.has(w)) out.push(w);
  }
  return out;
}

export type Idf = Map<string, number>;

/** Rarity weights over a set of texts (log of how few contain a word). */
export function idfOf(texts: string[][]): Idf {
  const df = new Map<string, number>();
  for (const t of texts) for (const w of new Set(t)) {
    df.set(w, (df.get(w) ?? 0) + 1);
  }
  const m = new Map<string, number>();
  for (const [w, n] of df) m.set(w, Math.log(1 + texts.length / n));
  return m;
}

function vec(t: string[], idf: Idf): Map<string, number> {
  const v = new Map<string, number>();
  for (const w of t) v.set(w, (v.get(w) ?? 0) + (idf.get(w) ?? 1));
  return v;
}

/** Cosine of two weighted word lists, 0 to 1. */
export function cosine(a: string[], b: string[], idf: Idf): number {
  if (a.length === 0 || b.length === 0) return 0;
  const x = vec(a, idf), y = vec(b, idf);
  let dot = 0, nx = 0, ny = 0;
  for (const [w, n] of x) { nx += n * n; dot += n * (y.get(w) ?? 0); }
  for (const n of y.values()) ny += n * n;
  return dot / Math.sqrt(nx * ny);
}

const readable = (p: string): string => {
  try { return decodeURI(p); } catch { return p; } // a stray per cent
};

/** A path as its language prefix and its slug words. */
export function pathParts(path: string): { lang: string | null;
  slug: string; tokens: string[] } {
  let p = readable(path.split("?")[0] ?? "").toLowerCase()
    .replace(/\.(html?|php|aspx?|jsp)$/, "").replace(/\/index$/, "")
    .replace(/\/+$/, "");
  let lang: string | null = null;
  const m = /^\/(en|ar)(?=\/|$)/.exec(p);
  if (m) { lang = m[1] as string; p = p.slice(m[0].length); }
  return { lang, slug: p === "" ? "/" : p,
    tokens: p.split(/[\/\-_+ ]+/).filter((x) => x.length > 0) };
}

/** Likeness of two paths, 0 to 1: same slug is 1, else shared words
 *  with a bonus when the last word matches. */
export function pathScore(a: string, b: string): number {
  const x = pathParts(a), y = pathParts(b);
  if (x.slug === y.slug) return 1;
  const sa = new Set(x.tokens), sb = new Set(y.tokens);
  const both = [...sa].filter((t) => sb.has(t)).length;
  const union = new Set([...sa, ...sb]).size;
  if (union === 0) return 0;
  const last = x.tokens.at(-1) === y.tokens.at(-1) && both > 0 ? 0.2 : 0;
  return Math.min(0.95, both / union + last);
}
