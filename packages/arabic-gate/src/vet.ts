// Vetting of the checkers (LEDGER 4me): run each tool on a set of
// known-good and known-bad Modern Standard Arabic lines and count what
// it catches (a finding on a bad line that its good twin lacks) and
// what it wrongly raises (a finding on any good line).
import { marketingRunCamel } from "./tool-camel";
import { marketingArabicRules } from "./rules";
import { marketingRunHunspell } from "./tool-hunspell";
import { marketingRunLanguageTool } from "./tool-languagetool";
import type { MarketingArabicLine, MarketingToolRun } from "./types";

export type VetSet = {
  pairs: { id: number; class: string; good: string; bad: string }[];
  good_only: string[];
};
export type VetScore = { tool: string; ran: boolean; why?: string;
  caught: Record<string, [number, number]>; caughtAll: [number, number];
  falseAlarms: number; goodLines: number; missed: string[];
  alarms: string[] };

const L = (id: string, ar: string): MarketingArabicLine => ({ id, ar });

export function vetLines(s: VetSet): MarketingArabicLine[] {
  return [...s.pairs.flatMap((p) => [L(`g${p.id}`, p.good),
    L(`b${p.id}`, p.bad)]),
  ...s.good_only.map((t, i) => L(`o${i + 1}`, t))];
}

export function scoreRun(s: VetSet, run: MarketingToolRun): VetScore {
  const base = { tool: run.tool, caught: {}, missed: [], alarms: [],
    caughtAll: [0, s.pairs.length] as [number, number], falseAlarms: 0,
    goodLines: s.pairs.length + s.good_only.length };
  if (!run.ran) return { ...base, ran: false, why: run.why };
  const by = (id: string) => run.findings.filter((f) => f.line === id);
  const out: VetScore = { ...base, ran: true };
  for (const p of s.pairs) {
    const c = out.caught[p.class] ??= [0, 0];
    c[1]++;
    if (by(`b${p.id}`).length > 0) { c[0]++; out.caughtAll[0]++; }
    else out.missed.push(`${p.class}: ${p.bad}`);
    for (const f of by(`g${p.id}`)) {
      out.falseAlarms++; out.alarms.push(`${p.good} -> ${f.message}`);
    }
  }
  s.good_only.forEach((t, i) => by(`o${i + 1}`).forEach((f) => {
    out.falseAlarms++; out.alarms.push(`${t} -> ${f.message}`);
  }));
  return out;
}

/** Every tool together: a line counts when any of them flags it. */
function union(s: VetSet, runs: MarketingToolRun[]): VetScore {
  const all: MarketingToolRun = { tool: "camel", ran: true, findings:
    runs.flatMap((r) => (r.ran ? r.findings : [])) };
  return { ...scoreRun(s, all), tool: "all together" };
}

export async function vetAll(s: VetSet): Promise<VetScore[]> {
  const lines = vetLines(s);
  const rules: MarketingToolRun = { tool: "rules" as never, ran: true,
    findings: marketingArabicRules(lines) };
  const did = await marketingRunCamel(lines, ["--dialect"]);
  const runs = [rules, marketingRunHunspell(lines),
    await marketingRunLanguageTool(lines),
    await marketingRunCamel(lines)];
  const scores = runs.map((r) => scoreRun(s, r));
  scores.push({ ...scoreRun(s, did), tool: "camel+dialect-model" });
  scores.push(union(s, runs));
  return scores;
}
