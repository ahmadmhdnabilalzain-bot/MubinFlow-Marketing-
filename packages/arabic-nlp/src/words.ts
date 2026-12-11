// Plain words for a report, so the limits travel with the numbers.
import type { Output } from "./schema";

export function summary(out: Output): string[] {
  const by = new Map<string, number>();
  for (const r of out.results) {
    by.set(r.dialect.route, (by.get(r.dialect.route) ?? 0) + 1);
  }
  const lines = [...by].sort((a, b) => b[1] - a[1])
    .map(([route, n]) => `${route}: ${n} of ${out.count}`);
  const weak = out.results.filter((r) => !r.sentiment.reliable).length;
  lines.push(`sentiment unreliable on ${weak} of ${out.count}`);
  return [...lines, ...out.limits];
}
