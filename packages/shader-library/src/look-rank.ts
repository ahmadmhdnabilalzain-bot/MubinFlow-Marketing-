// Ranks looks against an ask: what the order's trade says, light or
// dark, still or moving, the side of the words, and what each entry says
// it is for and not for. An order number breaks ties, so two clients of
// one trade do not get the same look and one order always does.
export type LookFacts = { trade?: string; tone?: string; motion?: string;
  side?: string; seed?: string };
export type Rankable = { id: string; name: string; summary: string;
  use: string; avoid: string; tone: "light" | "dark";
  motion: "still" | "moving"; sided: boolean };

const DULL = new Set(["and", "the", "for", "not", "with", "page", "pages",
  "are", "that", "this", "its", "where", "use", "from", "any", "than"]);
export const words = (s: string): string[] => s.toLowerCase()
  .split(/[^a-z0-9]+/)
  .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w))
  .filter((w) => (w.length > 2 || /^\d$/.test(w)) && !DULL.has(w));

const hash = (s: string): number => [...s].reduce(
  (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

export function lookScore(e: Rankable, f: LookFacts): number {
  const ask = new Set(words(f.trade ?? ""));
  const name = new Set(words(e.name)), use = new Set(words(e.use));
  const about = new Set(words(e.summary.split(" Use: ")[0]!));
  const no = new Set(words(e.avoid));
  let n = 0;
  for (const w of ask) {
    if (name.has(w)) n += 3;
    if (use.has(w)) n += 2;
    else if (about.has(w)) n += 1;
    if (no.has(w) && !use.has(w) && !name.has(w)) n -= 3;
  }
  if (f.trade?.toLowerCase().includes(e.name.toLowerCase())) n += 20;
  if (f.tone) n += e.tone === f.tone ? 4 : -4;
  if (f.motion) n += e.motion === f.motion ? 2 : -2;
  if (f.side && e.sided) n += 1;
  return n;
}

/** Every entry given, best first; nothing is left out. With no facts the
 * list keeps its own order. */
export function rankLooks<T extends Rankable>(list: T[],
  f: LookFacts): T[] {
  if (!f.trade && !f.tone && !f.motion && !f.side && !f.seed) return list;
  const turn = (e: T) => (hash(`${f.seed ?? ""}:${e.id}`) % 1000) / 700;
  return list.map((e) => ({ e, n: lookScore(e, f) + turn(e) }))
    .sort((a, b) => b.n - a.n || a.e.id.localeCompare(b.e.id))
    .map((x) => x.e);
}
