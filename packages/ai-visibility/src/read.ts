// One answer, read: which brands it names, which addresses it cites,
// which is named first, and how the sentences about the client read.
import { find, fold, hostOf, langOf } from "./text";
import { sentimentAround } from "./sentiment";
import type { Answer, Brand, Client, Reading } from "./types";

function names(b: Brand): string[] { return [b.name, ...b.aliases]; }

/** Earliest place any name of a brand occurs, or -1. */
function first(text: string, b: Brand): number {
  const hits = names(b).map((n) => find(text, n)).filter((i) => i >= 0);
  return hits.length === 0 ? -1 : Math.min(...hits);
}

function allPlaces(text: string, b: Brand): number[] {
  const out: number[] = [];
  for (const n of names(b)) {
    for (let i = find(text, n); i >= 0; i = find(text, n, i + 1)) {
      out.push(i);
    }
  }
  return out;
}

function owns(host: string, b: Brand): boolean {
  return b.domains.some((d) => host === d || host.endsWith("." + d));
}

/** Reads one answer for a client. */
export function read(a: Answer, c: Client): Reading {
  const folded = fold(a.text);
  const brands = [c.brand, ...c.rivals];
  const firsts = brands.map((b) => ({ b, at: first(a.text, b) }))
    .filter((x) => x.at >= 0).sort((x, y) => x.at - y.at);
  const hosts = a.cited.map(hostOf).filter((h): h is string => h !== null);
  const own = firsts.some((x) => x.b === c.brand);
  const ownCited = hosts.some((h) => owns(h, c.brand));
  return {
    engine: a.engine, promptId: a.promptId, runAt: a.runAt,
    lang: langOf(a.text), named: firsts.map((x) => x.b.name),
    citedHosts: [...new Set(hosts)],
    brandCited: ownCited,
    brandFirst: firsts[0]?.b === c.brand,
    sentiment: own ? sentimentAround(folded, allPlaces(a.text, c.brand))
      : "neutral",
    rivalsNamed: c.rivals.filter((r) => first(a.text, r) >= 0)
      .map((r) => r.name),
  };
}
