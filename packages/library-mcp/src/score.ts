// Ranking by a brief: a plain additive score, no model, no network.
// Same brief and catalogue in, same order out; ties break by id.
import type { MarketingBrief, MarketingHit, MarketingItem,
  MarketingWeight } from "./types";

const STOP = new Set(["the", "and", "for", "with", "that", "this", "from",
  "into", "our", "your", "are", "has", "have", "not", "but", "its"]);

export const MARKETING_SCORE = { title: 3, tag: 2, summary: 1, mood: 4,
  moodSoft: 2, stack: 3, stackMiss: -2, fit: 3, fitFar: -4 } as const;

const RANK: Record<MarketingWeight, number> = { light: 0, standard: 1,
  rich: 2 };

export const marketingWords = (s: string): string[] => [...new Set(
  s.toLowerCase().split(/[^a-z0-9]+/).filter(
    (w) => w.length >= 3 && !STOP.has(w)))];

const has = (hay: string[], w: string): boolean => hay.some(
  (h) => h === w || h.startsWith(w) || w.startsWith(h) && h.length >= 4);

function textScore(it: MarketingItem, words: string[],
  why: string[]): number {
  const title = marketingWords(it.title);
  const tags = it.tags.flatMap(marketingWords);
  const body = marketingWords(`${it.summary} ${it.sector ?? ""}`);
  let s = 0;
  for (const w of words) {
    const [pts, where] = has(title, w) ? [MARKETING_SCORE.title, "title"]
      : has(tags, w) ? [MARKETING_SCORE.tag, "tag"]
        : has(body, w) ? [MARKETING_SCORE.summary, "summary"] : [0, ""];
    if (pts) { s += pts; why.push(`${w} in ${where}`); }
  }
  return s;
}

function moodScore(it: MarketingItem, mood: string[],
  why: string[]): number {
  const moods = it.moods.flatMap(marketingWords);
  const soft = [...it.tags.flatMap(marketingWords),
    ...marketingWords(it.summary)];
  let s = 0;
  for (const m of mood.flatMap(marketingWords)) {
    if (has(moods, m)) { s += MARKETING_SCORE.mood; why.push(`mood ${m}`); }
    else if (has(soft, m)) { s += MARKETING_SCORE.moodSoft;
      why.push(`mood ${m} (soft)`); }
  }
  return s;
}

function stackScore(it: MarketingItem, stack: string[],
  why: string[]): number {
  if (!stack.length || !it.stacks.length) return 0;
  const mine = it.stacks.map((x) => x.toLowerCase());
  const hit = stack.map((x) => x.toLowerCase()).filter(
    (x) => mine.includes(x));
  if (!hit.length) { why.push("stack not offered");
    return MARKETING_SCORE.stackMiss; }
  why.push(`stack ${hit.join("+")}`);
  return MARKETING_SCORE.stack * hit.length;
}

function fitScore(it: MarketingItem, q: MarketingWeight | undefined,
  why: string[]): number {
  if (!q) return 0;
  const d = Math.abs(RANK[it.weight] - RANK[q]);
  if (d === 0) { why.push(`weight ${q}`); return MARKETING_SCORE.fit; }
  if (d === 1) return 0;
  why.push(`weight ${it.weight} far from ${q}`);
  return MARKETING_SCORE.fitFar;
}

export const marketingHasCriteria = (b: MarketingBrief): boolean =>
  Boolean(b.brand || b.text || b.quality || b.mood?.length
    || b.stack?.length);

/** Score one item. Reasons say which parts counted. */
export function marketingScoreItem(it: MarketingItem,
  b: MarketingBrief): MarketingHit {
  const reasons: string[] = [];
  const words = marketingWords(`${b.brand ?? ""} ${b.text ?? ""}`);
  const score = textScore(it, words, reasons)
    + moodScore(it, b.mood ?? [], reasons)
    + stackScore(it, b.stack ?? [], reasons)
    + fitScore(it, b.quality, reasons);
  return { item: it, score, reasons };
}

/** Ranked hits, best first. With criteria, only a positive score
 * stays; with none, everything stays in id order. */
export function marketingScoreItems(items: MarketingItem[],
  b: MarketingBrief): MarketingHit[] {
  const pool = items.filter((i) => !b.kinds?.length
    || b.kinds.includes(i.kind));
  const need = marketingHasCriteria(b);
  return pool.map((i) => marketingScoreItem(i, b))
    .filter((h) => !need || h.score > 0)
    .sort((a, c) => c.score - a.score
      || (a.item.id < c.item.id ? -1 : 1));
}
