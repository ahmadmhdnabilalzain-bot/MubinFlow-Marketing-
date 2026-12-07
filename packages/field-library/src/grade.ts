import type { Grade, Leaf, Place } from "./types";

export const GRADES: Grade[] = ["luxury", "premium", "mid", "value"];
export type Read = { grade: Grade | "not known"; basis: string };

const BY_LEVEL: Record<number, Grade> = {
  4: "luxury", 3: "premium", 2: "mid", 1: "value",
};

function byStars(n: number): Grade {
  return n >= 5 ? "luxury" : n === 4 ? "premium" : n === 3 ? "mid" :
    "value";
}

function byBands(price: number, b: [number, number, number]): Grade {
  return price <= b[0] ? "value" : price <= b[1] ? "mid" :
    price <= b[2] ? "premium" : "luxury";
}

/**
 * The grade of a place from signals that can be shown. Where nothing
 * shows it: "not known". Never a guess.
 */
export function readGrade(p: Place, leaf: Leaf): Read {
  if (p.stars != null) {
    return { grade: byStars(p.stars),
      basis: `official classification of ${p.stars} stars` };
  }
  if (p.publishedPrice != null && leaf.bands) {
    return { grade: byBands(p.publishedPrice, leaf.bands),
      basis: `published price AED ${p.publishedPrice} against the ` +
        `bands for this kind` };
  }
  const lvl = p.priceLevel;
  if (lvl != null && BY_LEVEL[lvl]) {
    return { grade: BY_LEVEL[lvl]!, basis: `map price level ${lvl} of 4` };
  }
  return { grade: "not known",
    basis: "no price level, published price or classification shown" };
}

const WORDS: [Grade, string[]][] = [
  ["luxury", ["luxury", "ultra", "fine dining", "haute", "bespoke",
    "فاخر"]],
  ["premium", ["premium", "upscale", "boutique", "artisan", "مميز"]],
  ["value", ["affordable", "budget", "value", "low cost", "cheap eats",
    "اقتصادي"]],
  ["mid", ["mid-range", "mid range", "casual", "family friendly",
    "متوسط"]],
];

/** A client's grade from its own words, or from its prices. */
export function clientGrade(
  words: string, price: number | null, leaf: Leaf | undefined,
): { grade: Grade | "not known"; reason: string } {
  const t = words.toLowerCase();
  for (const [g, list] of WORDS) {
    const hit = list.find((w) => t.includes(w));
    if (hit) return { grade: g, reason: `profile says "${hit}"` };
  }
  if (price !== null && leaf?.bands) {
    return { grade: byBands(price, leaf.bands),
      reason: `price AED ${price} against the bands for this kind` };
  }
  return { grade: "not known",
    reason: "no word or price shows the grade; asked of the client" };
}
