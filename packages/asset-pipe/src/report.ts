import type { Document } from "@gltf-transform/core";
import { checkBudget, measure } from "./measure";
import type { Budget, LicenceRecord, Report, Tier } from "./types";

export function buildReport(name: string, doc: Document, glb: Uint8Array,
  tier: Tier, steps: string[], licences: LicenceRecord[] = [],
  budget?: Budget): Report {
  const m = measure(doc, glb.byteLength);
  const lines = checkBudget(m, tier, budget);
  return { name, tier, measure: m, lines, ok: lines.every((l) => l.ok),
    steps, licences };
}

const KB = 1024;
const fmt = (key: string, n: number): string =>
  key.endsWith("Bytes") ? `${(n / KB).toFixed(1)} KB` : String(n);

/** One readable block, for the console and for a build log. */
export function formatReport(r: Report): string {
  const rows = r.lines.map((l) =>
    `  ${l.ok ? "ok  " : "OVER"} ${l.key.padEnd(13)}` +
    `${fmt(l.key, l.used).padStart(11)} / ${fmt(l.key, l.limit)}`);
  const lic = r.licences.map((l) => `  ${l.licence} ${l.source}:${l.id}`);
  return [`${r.name} (${r.tier}) ${r.ok ? "within" : "OVER"} budget`,
    ...rows, ...r.steps.map((s) => `  - ${s}`),
    ...(lic.length ? ["  licences:", ...lic] : [])].join("\n");
}
