// Moves catalogue rows of the shader editor unit from gap to ours, or
// records the scores and the next change, from the verdict files in
// lab/w-gap-shaders/verdicts/. Only rows of family "shader" whose
// look is in looks.json are touched.   npx tsx live/update-catalogue.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import looksJson from "../src/looks/looks.json" with { type: "json" };
import { answersOf } from "./sources";
import type { MarketingLookRow } from "../src/looks/types";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const LOOKS = looksJson as MarketingLookRow[];
const VDIR = "lab/w-gap-shaders/verdicts";
/** LEDGER 4op: a verdict counts only if dated on or after the cut in
 * org/verdict-void.json; the same rule as tools/lib/verdict-void.mjs. */
const CUT = Date.parse((JSON.parse(readFileSync(path.join(root,
  "org/verdict-void.json"), "utf8")) as { before: string }).before);
export const verdictCounts = (v: { at?: unknown }): boolean => {
  const t = typeof v.at === "string" ? Date.parse(v.at) : NaN;
  return Number.isFinite(t) && t >= CUT;
};
const LOOKS_FILE = "packages/shader-library/src/looks/looks.json";

type Verdict = { look: string; url: string; round: number; at?: string;
  outcome: "win" | "lose"; oursOverall: number; falls: { criterion: string;
  ours: number; floor: number }[]; ours: Record<string, number | null>;
  rivalScores: Record<string, number | null>; file: string };

/** The latest round of each judged look. */
export function latestVerdicts(): Verdict[] {
  const by = new Map<string, Verdict>();
  for (const f of readdirSync(path.join(root, VDIR)).sort()) {
    const v = JSON.parse(readFileSync(path.join(root, VDIR, f), "utf8")) as
      Verdict;
    v.file = `${VDIR}/${f}`;
    if (!verdictCounts(v)) continue;
    const old = by.get(v.look);
    if (!old || old.round <= v.round) by.set(v.look, v);
  }
  return [...by.values()];
}

/** Technique -> the verdicts that judged it (latest rounds). */
export function byTechnique(vs: Verdict[]): Map<string, Verdict[]> {
  const m = new Map<string, Verdict[]>();
  for (const v of vs) {
    const t = LOOKS.find((l) => l.id === v.look)!.tech;
    m.set(t, [...(m.get(t) ?? []), v]);
  }
  return m;
}

const sourceOf = (tech: string): string => {
  for (const f of readdirSync(path.join(here, "../src/looks")))
    if (/^engine-.*\.ts$/.test(f) && readFileSync(path.join(here,
      "../src/looks", f), "utf8").includes(`id: "${tech}"`))
      return `packages/shader-library/src/looks/${f}`;
  throw new Error(`no source for ${tech}`);
};

const wrap = (s: string, n = 66): string[] => {
  const out: string[] = []; let line = "";
  for (const w of s.split(/\s+/)) {
    if (line && line.length + 1 + w.length > n) { out.push(line);
      line = w; } else line = line ? `${line} ${w}` : w;
  }
  return line ? [...out, line] : out;
};

const nextChange = (v: Verdict): string => v.falls.length === 0 ? "none"
  : `raise ${v.falls.map((f) => `${f.criterion} (${f.ours} to ${f.floor})`)
    .join(", ")}`;

export function updateRows(rows: Record<string, unknown>[],
  techs: Map<string, Verdict[]>): number {
  let n = 0;
  for (const r of rows) {
    if (r["family"] !== "shader") continue;
    const look = LOOKS.find((l) =>
      answersOf(l).includes(String(r["url"])));
    const vs = look ? techs.get(look.tech) : undefined;
    const gap = r["gap"] as { reason?: string[]; history?: string[] }
      | undefined;
    // LEDGER 4op: a row put back for a void verdict stays so until a
    // verdict that counts is filed.
    if (!vs && String(gap?.reason?.[0] ?? "").toLowerCase()
      .startsWith("not judged (4op):")) continue;
    if (look && !vs && r["gap"]) {
      r["ours"] = [...new Set([...(r["ours"] as string[] ?? []), LOOKS_FILE,
        sourceOf(look.tech)])];
      r["look"] = look.id;
      r["gap"] = { reason: wrap(`Built as look ${look.id} (technique `
        + `${look.tech}); not judged (4oj): judging is off, so no verdict `
        + "file and the row stays a gap."), unit: "shader-editor" };
      n++;
      continue;
    }
    if (!look || !vs) continue;
    const won = vs.every((v) => v.outcome === "win");
    const best = vs.find((v) => v.outcome === (won ? "win" : "lose"))!;
    const ours = new Set([...(r["ours"] as string[] ?? []), LOOKS_FILE,
      sourceOf(look.tech), "packages/shader-library/src/looks/export.ts"]);
    r["ours"] = [...ours];
    r["look"] = look.id;
    r["verdict"] = best.file;
    if (won) delete r["gap"];
    else r["gap"] = { reason: wrap(`Built as look ${look.id} (technique `
      + `${look.tech}); judged blind against the held capture, lost: `
      + `${best.falls.map((f) => `${f.criterion} ${f.ours} under `
        + `${f.floor}`).join(", ")}. Next: ${nextChange(best)}.`),
    unit: "shader-editor", ...(gap?.history ? { history: gap.history }
      : {}) };
    n++;
  }
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const techs = byTechnique(latestVerdicts());
  // A win by one look of a technique covers every row of its family.
  for (const [tech, vs] of techs) {
    if (!vs.every((v) => v.outcome === "win")) continue;
    const f = path.join(root, vs[0]!.file);
    const j = JSON.parse(readFileSync(f, "utf8")) as Record<string,
      unknown>;
    j["covers"] = LOOKS.filter((l) => l.tech === tech)
      .flatMap(answersOf);
    writeFileSync(f, `${JSON.stringify(j, null, 1)}\n`);
  }
  for (const p of ["d", "d2", "d3"]) {
    const f = path.join(root, `org/horizonx-catalogue/${p}.json`);
    const rows = JSON.parse(readFileSync(f, "utf8")) as
      Record<string, unknown>[];
    const n = updateRows(rows, techs);
    writeFileSync(f, `${JSON.stringify(rows, null, 1)}\n`);
    console.log(`${p}: ${n} rows updated`);
  }
}
