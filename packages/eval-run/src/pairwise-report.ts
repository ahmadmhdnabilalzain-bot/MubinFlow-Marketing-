// The report for one pack: win, tie and loss counts, the weighted
// score, length bias, and the judge's reasons.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { PairFile } from "./pairwise";
import { refuseInside } from "./result";
import { lengthLine, lengthNoteOf, type Shape } from "./length-control";

/** The length line for one run: pack is A, bare is B. Files from
 * before the shapes were kept give words only, with no flag marks. */
export function pairLength(r: PairFile["runs"][number]): string {
  const w: "A" | "B" | "tie" = r.settled.winner === "pack" ? "A"
    : r.settled.winner === "bare" ? "B" : "tie";
  if (!r.packShape || !r.bareShape) {
    const s = (n: number): Shape => ({ words: n, marks: 0, density: 0 });
    const n = lengthNoteOf(s(r.band.lenA), s(r.band.lenB), w);
    return lengthLine(n).replace(/, 0 marks per 100 words/g, "")
      .replace(/^A:/, "Pack:").replace("; B:", "; bare:");
  }
  return lengthLine(lengthNoteOf(r.packShape, r.bareShape, w))
    .replace(/^A:/, "Pack:").replace("; B:", "; bare:");
}

export type Tally = { win: number; tie: number; loss: number;
  weighted: number; longerWon: number; decided: number;
  trimmed: number };

/** Counts from the pack's side; `weighted` sums margins (+ win, - loss). */
export function tally(f: PairFile): Tally {
  const t: Tally = { win: 0, tie: 0, loss: 0, weighted: 0, longerWon: 0,
    decided: 0, trimmed: 0 };
  for (const r of f.runs) {
    const s = r.settled;
    if (r.band.trimmed) t.trimmed += 1;
    if (s.winner === "tie") { t.tie += 1; continue; }
    t.decided += 1;
    const packLonger = r.band.lenA >= r.band.lenB;
    if (s.winner === "pack") {
      t.win += 1; t.weighted += s.weight;
      if (packLonger) t.longerWon += 1;
    } else {
      t.loss += 1; t.weighted -= s.weight;
      if (!packLonger) t.longerWon += 1;
    }
  }
  return t;
}

/** Markdown: a summary table, then each run's lengths and reasons. */
export function pairReport(f: PairFile): string {
  const t = tally(f);
  const bias = t.decided === 0 ? "-"
    : `${t.longerWon} of ${t.decided} decided went to the longer`;
  const out = [`# Pack ${f.pack}: with the pack against the bare model`,
    "", `Runs: ${f.runs.length} (n ${f.n}). Agent ${f.agentModel}, `
    + `judge ${f.judgeModel}. Length band ${f.ratio}.`, "",
    "| wins | ties | losses | weighted | length bias | trimmed |",
    "| --- | --- | --- | --- | --- | --- |",
    `| ${t.win} | ${t.tie} | ${t.loss} | ${t.weighted} | ${bias} | `
    + `${t.trimmed} |`, ""];
  if (f.stopped) out.push(`Stopped: ${f.stopped}.`, "");
  for (const r of f.runs) {
    out.push(`## Scenario ${r.scenario}, run ${r.run}: `
      + `${r.settled.winner}${r.settled.agreed ? "" : " (orders differ)"}`,
    "", `Words: pack ${r.band.lenA}, bare ${r.band.lenB}; shown `
    + `${r.band.shownA} and ${r.band.shownB}.`, "",
    `Length: ${pairLength(r)}`, "");
    if (r.failed) out.push(`Failed: ${r.failed}.`, "");
    r.settled.reasons.forEach((x, i) => out.push(
      `- Order ${i + 1}: ${x}`));
    out.push("");
  }
  return out.join("\n");
}

/** Writes the JSON and the report under `out`, outside the repo. */
export function writePair(out: string, root: string, f: PairFile):
  string {
  refuseInside(out, root);
  mkdirSync(out, { recursive: true });
  const base = path.join(out, `${f.pack}-pairwise-`
    + f.at.replace(/[:.]/g, "-"));
  writeFileSync(`${base}.json`, `${JSON.stringify(f, null, 1)}\n`);
  writeFileSync(`${base}.md`, `${pairReport(f)}\n`);
  return `${base}.md`;
}
