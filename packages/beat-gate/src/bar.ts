import type { Dimension, Sample } from "./types";

export interface Bar { value: number; setBy: string }

type Scored = { s: Sample; v: number };

function sorted(list: Sample[], d: Dimension): Scored[] {
  return list.map((s) => ({ s, v: s.measures.judged[d] }))
    .sort((a, b) => a.v - b.v);
}

/** Upper median: for an even count the higher middle piece. */
export function median(list: Sample[], d: Dimension): Bar | null {
  const a = sorted(list, d);
  const p = a[Math.floor(a.length / 2)];
  return p ? { value: p.v, setBy: p.s.id } : null;
}

/** Top quarter: the 75th percentile by nearest rank, a real piece. */
export function topQuarter(list: Sample[], d: Dimension): Bar | null {
  const a = sorted(list, d);
  const p = a[Math.max(0, Math.ceil(a.length * 0.75) - 1)];
  return p ? { value: p.v, setBy: p.s.id } : null;
}

/** The best of the client's median and each rival's top quarter. */
export function barFor(client: Sample[],
  rivals: Sample[][], d: Dimension): Bar | null {
  const all = [median(client, d), ...rivals.map((r) => topQuarter(r, d))]
    .filter((b): b is Bar => b !== null);
  return all.reduce<Bar | null>((best, b) =>
    best === null || b.value > best.value ? b : best, null);
}
