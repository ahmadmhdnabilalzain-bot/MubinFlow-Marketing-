// Scores per engine and language. English and Arabic are never
// blended: an engine can cite the client in one and not the other.
import type { Client, EngineId, Lang, Reading, Sentiment } from "./types";

export interface Score {
  engine: EngineId; lang: Lang; runs: number;
  /** Share of runs where the client is named or cited. */
  appearance: number;
  /** Share of runs that cite an address of the client. */
  citation: number;
  /** Share of runs where the client is the first brand named. */
  firstPosition: number;
  /** Client mentions over all brand mentions (client and rivals). */
  shareOfVoice: number;
  sentiment: Record<Sentiment, number>;
  rivals: { name: string; runs: number }[];
  topHosts: { host: string; runs: number }[];
}

const rate = (n: number, d: number) => d === 0 ? 0 : n / d;

function tally(items: string[]): { key: string; n: number }[] {
  const m = new Map<string, number>();
  for (const i of items) m.set(i, (m.get(i) ?? 0) + 1);
  return [...m].map(([key, n]) => ({ key, n }))
    .sort((a, b) => b.n - a.n || a.key.localeCompare(b.key));
}

function one(c: Client, engine: EngineId, lang: Lang,
  rs: Reading[]): Score {
  const own = rs.filter((r) => r.named.includes(c.brand.name));
  const mine = own.length;
  const others = rs.reduce((n, r) => n + r.rivalsNamed.length, 0);
  const sentiment: Record<Sentiment, number> = { positive: 0,
    neutral: 0, negative: 0 };
  for (const r of own) sentiment[r.sentiment] += 1;
  return {
    engine, lang, runs: rs.length,
    appearance: rate(rs.filter((r) => r.named.includes(c.brand.name)
      || r.brandCited).length, rs.length),
    citation: rate(rs.filter((r) => r.brandCited).length, rs.length),
    firstPosition: rate(rs.filter((r) => r.brandFirst).length, rs.length),
    shareOfVoice: rate(mine, mine + others),
    sentiment,
    rivals: tally(rs.flatMap((r) => r.rivalsNamed))
      .map((x) => ({ name: x.key, runs: x.n })),
    topHosts: tally(rs.flatMap((r) => r.citedHosts)).slice(0, 10)
      .map((x) => ({ host: x.key, runs: x.n })),
  };
}

/** One score per engine and language that has readings. */
export function score(c: Client, readings: Reading[]): Score[] {
  const groups = new Map<string, Reading[]>();
  for (const r of readings) {
    const k = `${r.engine}|${r.lang}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b))
    .map(([k, rs]) => {
      const [engine, lang] = k.split("|") as [EngineId, Lang];
      return one(c, engine, lang, rs);
    });
}
