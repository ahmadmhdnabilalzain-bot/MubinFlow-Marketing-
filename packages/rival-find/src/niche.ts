// Same line of business: overlap of product categories, after
// words are brought to one canonical form.

const STOP = new Set(["baby", "babies", "kid", "kids", "child",
  "children", "and", "the", "for", "shop", "online", "store", "uae",
  "dubai", "new", "sale", "all", "range", "collection", "products"]);

/** Words that mean the same line; the key is the canonical word. */
const CANON: Record<string, string[]> = {
  bed: ["cot", "crib", "bassinet", "cradle", "bed", "mattress"],
  changing: ["changing", "diaper", "nappy"],
  furniture: ["furniture", "wardrobe", "dresser", "drawer",
    "nursery", "chair", "shelf", "storage", "rocker"],
  toy: ["toy", "plush", "puzzle", "doll", "lego", "game"],
  feeding: ["feeding", "bottle", "formula", "sterilizer"],
  clothing: ["clothing", "clothes", "onesie", "apparel", "wear"],
  stroller: ["stroller", "pram", "pushchair", "carseat"],
  bedding: ["bedding", "sheet", "blanket", "duvet", "linen"],
};
const LOOKUP = new Map<string, string>();
for (const [k, ws] of Object.entries(CANON)) {
  for (const w of ws) LOOKUP.set(w, k);
}

const stem = (w: string) => w.replace(/(es|s)$/u, (m, _g, i, s) =>
  s.length - m.length >= 3 ? "" : m);

/** Canonical line words of one category phrase. */
export function lines(phrase: string): string[] {
  const out: string[] = [];
  for (const raw of phrase.toLowerCase().split(/[^a-z؀-ۿ]+/u)) {
    if (!raw || STOP.has(raw)) continue;
    const w = stem(raw);
    const k = LOOKUP.get(w) ?? LOOKUP.get(raw);
    if (k) out.push(k);
  }
  return [...new Set(out)];
}

export interface Niche {
  score: number;
  evidence: string[];
}

/** Share of the client's lines the candidate also sells, less a
 * penalty when the candidate mostly sells other lines (a toy shop). */
export function nicheScore(client: string[], cand: string[]): Niche {
  const mine = new Set(client.flatMap(lines));
  const theirs = new Set(cand.flatMap(lines));
  if (mine.size === 0 || theirs.size === 0) return { score: 0,
    evidence: ["no product lines could be read"] };
  const shared = [...mine].filter((l) => theirs.has(l));
  const cover = shared.length / mine.size;
  const focus = shared.length / theirs.size;
  const score = Math.round((0.7 * cover + 0.3 * focus) * 100) / 100;
  return { score, evidence: [
    `shared lines: ${shared.join(", ") || "none"}`,
    `client lines: ${[...mine].join(", ")}`,
    `candidate lines: ${[...theirs].join(", ")}`] };
}
