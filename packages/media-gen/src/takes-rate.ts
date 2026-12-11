// First-pass rate: the share of assets accepted at their first
// counted attempt, against the owner's aim of nine in ten
// (LEDGER.md 4de, 4bd) and the playbook's alarm line of 80 per cent
// (audit-first-attempt.md, read 2026-12-10). A planned test draft is
// not the first attempt; fewer than 20 assets concludes nothing.
import type { Take } from "./takes-types";

export const AIM = 0.9;
export const ALARM = 0.8;
export const MIN_ASSETS = 20;

export type Rate = { assets: number; passed: number; share: number;
  status: "meets-aim" | "below-aim" | "alarm" | "too-few" };
export type Report = Rate & { byKind: Record<string, Rate>;
  byModel: Record<string, Rate>; topFlaws: [string, number][] };

function rate(rows: { pass: boolean }[]): Rate {
  const assets = rows.length;
  const passed = rows.filter((r) => r.pass).length;
  const share = assets ? passed / assets : 0;
  const status = assets < MIN_ASSETS ? "too-few"
    : share >= AIM ? "meets-aim" : share >= ALARM ? "below-aim" : "alarm";
  return { assets, passed, share, status };
}

function group(rows: { pass: boolean; k: string }[]) {
  const out: Record<string, Rate> = {};
  for (const k of new Set(rows.map((r) => r.k))) {
    out[k] = rate(rows.filter((r) => r.k === k));
  }
  return out;
}

/** The report over takes of any shots; one row per asset (shot). */
export function firstPassReport(takes: Take[]): Report {
  const firsts = new Map<string, Take>();
  for (const t of takes) {
    if (t.role === "final" && !firsts.has(t.shot)) firsts.set(t.shot, t);
  }
  const rows = [...firsts.values()].map((t) => ({
    pass: t.verdict === "keep", kind: t.kind, model: t.model,
    flaw: t.flaw }));
  const flaws = new Map<string, number>();
  for (const r of rows) {
    if (!r.pass && r.flaw) flaws.set(r.flaw, (flaws.get(r.flaw) ?? 0) + 1);
  }
  return { ...rate(rows),
    byKind: group(rows.map((r) => ({ pass: r.pass, k: r.kind }))),
    byModel: group(rows.map((r) => ({ pass: r.pass, k: r.model }))),
    topFlaws: [...flaws.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3) };
}
