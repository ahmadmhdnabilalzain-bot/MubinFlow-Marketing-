// The audit sheet: one row per question and engine, saying how often
// the client was named, which rivals were named and which sites were
// cited. A rival agency sells this as its first-week deliverable (40
// questions, 5 engines); here it is built from the readings we hold.
// English and Arabic rows stay apart, as in score().
import type { EngineId, Lang, Reading } from "./types";

export interface MarketingSheetRow {
  promptId: string; engine: EngineId; lang: Lang; runs: number;
  clientNamedRuns: number;
  rivalsNamed: { name: string; runs: number }[];
  citedHosts: { host: string; runs: number }[];
}

const tally = (xs: string[]) => {
  const m = new Map<string, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** Rows sorted by prompt, then engine. `brand` is the client's name
 * as the readings carry it in `named`. */
export function marketingAuditSheet(brand: string, rs: Reading[]):
  MarketingSheetRow[] {
  const groups = new Map<string, Reading[]>();
  for (const r of rs) {
    const k = `${r.promptId}|${r.engine}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b))
    .map(([k, g]) => {
      const [promptId, engine] = k.split("|") as [string, EngineId];
      return { promptId, engine, lang: g[0]!.lang, runs: g.length,
        clientNamedRuns: g.filter((r) => r.named.includes(brand)).length,
        rivalsNamed: tally(g.flatMap((r) => r.rivalsNamed))
          .map(([name, runs]) => ({ name, runs })),
        citedHosts: tally(g.flatMap((r) => r.citedHosts))
          .map(([host, runs]) => ({ host, runs })) };
    });
}

/** The sheet as a markdown table, for a client file. */
export function marketingSheetMarkdown(rows: MarketingSheetRow[]): string {
  const head = "| Question | Engine | Runs | Client named | Rivals named "
    + "| Sites cited |\n| --- | --- | --- | --- | --- | --- |";
  const cell = (xs: { runs: number }[], f: (x: any) => string) =>
    xs.length === 0 ? "none" : xs.map(f).join(", ");
  return [head, ...rows.map((r) => `| ${r.promptId} | ${r.engine} | `
    + `${r.runs} | ${r.clientNamedRuns}/${r.runs} | `
    + `${cell(r.rivalsNamed, (x) => `${x.name} ${x.runs}`)} | `
    + `${cell(r.citedHosts, (x) => `${x.host} ${x.runs}`)} |`)].join("\n");
}
