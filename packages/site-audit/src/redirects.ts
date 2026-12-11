// Redirect rules checked as a graph: loops, chains and self-moves.
// Used on a map for a site move, and on the hops the crawl saw.
import type { Hop } from "./types";

export interface Rule { from: string; to: string }

export interface RuleIssue { kind: "loop" | "chain" | "self" | "duplicate";
  from: string; path: string[] }

/** Faults in a set of rules: each `from` should land in one hop. */
export function checkRules(rules: Rule[]): RuleIssue[] {
  const out: RuleIssue[] = [];
  const next = new Map<string, string>();
  for (const r of rules) {
    if (r.from === r.to) { out.push({ kind: "self", from: r.from,
      path: [r.from] }); continue; }
    if (next.has(r.from) && next.get(r.from) !== r.to) out.push({
      kind: "duplicate", from: r.from, path: [r.from, r.to] });
    else next.set(r.from, r.to);
  }
  for (const from of next.keys()) {
    const path = [from];
    let at = next.get(from);
    while (at !== undefined && !path.includes(at) && path.length < 20) {
      path.push(at);
      at = next.get(at);
    }
    if (at !== undefined && path.includes(at)) out.push({ kind: "loop",
      from, path: [...path, at] });
    else if (path.length > 2) out.push({ kind: "chain", from, path });
  }
  return out;
}

/** The hops of one answered request, as rules. */
export const rulesOf = (chain: Hop[]): Rule[] => chain.slice(0, -1)
  .map((h, i) => ({ from: h.url, to: (chain[i + 1] as Hop).url }));

/** True when the first hop is a temporary move (302, 303, 307). */
export const temporary = (chain: Hop[]): boolean =>
  chain.length > 1 && [302, 303, 307].includes(chain[0]?.status ?? 0);
