import type { SlopReport } from "./slop";
import type { FormCheck, RunResult } from "./types";
import { SIDEWAYS } from "../../contract/src/site-widths.mjs";
import { formatWidths, WIDTHS, type WidthRun } from "./widths";

/** The scoring headings, in the order the reviewer fills them. */
export const HEADINGS = ["concept", "craft", "motion", "3D", "type",
  "detail", "performance", "accessibility", "Arabic", "mobile"] as const;
export type Heading = typeof HEADINGS[number];

const ms = (n: number | null) =>
  n === null ? "n/a" : n === 0 ? "<16" : String(n);
const mb = (n: number) => (n / 1048576).toFixed(2) + " MB";

function row(r: RunResult): string {
  const n = r.numbers;
  return `| ${r.id} | ${n.fpsMean} | ${n.fpsP5} | ${n.lcpMs ?? "n/a"} `
    + `| ${n.cls} | ${ms(n.inpWorstMs)} | ${ms(n.inpP75Ms)} `
    + `| ${mb(n.totalBytes)} | ${mb(n.glBytes)} `
    + `| ${n.glContexts} | ${mb(n.gpuBytes)} | ${r.overflowX ? "yes" : "no"} |`;
}

/** Throttled phone beside the same page unthrottled. */
function throttledRow(t: RunResult, runs: RunResult[]): string {
  const base = runs.find((r) => r.viewport === "phone"
    && r.locale === t.locale && r.page === t.page);
  const a = base?.numbers, n = t.numbers;
  return `| ${t.id} | ${a?.lcpMs ?? "n/a"} | ${n.lcpMs ?? "n/a"} `
    + `| ${a?.cls ?? "n/a"} | ${n.cls} | ${ms(a?.inpWorstMs ?? null)} `
    + `| ${ms(n.inpWorstMs)} | ${ms(n.inpP75Ms)} |`;
}

function throttledTable(t: RunResult[], runs: RunResult[]): string[] {
  if (t.length === 0) return [];
  return [`## Phone, throttled`, ``,
    `CPU slowed 4 times, 1.6 Mbps down, 150 ms round trip, 390 by 844. `
    + `INP is the worst interaction; "<16" means under the 16 ms `
    + `event threshold.`, ``,
    `| run | LCP ms | LCP ms throttled | CLS | CLS throttled `
    + `| INP ms | INP ms throttled | INP p75 throttled |`,
    `|---|---|---|---|---|---|---|---|`,
    ...t.map((x) => throttledRow(x, runs)), ``];
}

function evidence(h: Heading, runs: RunResult[], forms: FormCheck[],
  thr: RunResult[]): string[] {
  const ar = runs.filter((r) => r.locale === "ar");
  const phone = runs.filter((r) => r.viewport === "phone");
  const f = (id: string) => forms.find((x) => x.id === id);
  switch (h) {
  case "performance": return runs.map((r) =>
    `${r.id}: ${r.numbers.fpsMean} fps mean, ${r.numbers.fpsP5} fps `
    + `5th-percentile, LCP ${r.numbers.lcpMs ?? "n/a"} ms, `
    + `CLS ${r.numbers.cls}, INP ${ms(r.numbers.inpWorstMs)} ms worst, `
    + `${ms(r.numbers.inpP75Ms)} ms p75, ${mb(r.numbers.totalBytes)}`)
    .concat(thr.map((r) => `${r.id}: LCP ${r.numbers.lcpMs ?? "n/a"} ms, `
    + `CLS ${r.numbers.cls}, INP ${ms(r.numbers.inpWorstMs)} ms worst`));
  case "3D": return runs.map((r) => `${r.id}: WebGL contexts `
    + `${r.numbers.glContexts}, uploaded ${mb(r.numbers.glBytes)}, WebGPU `
    + `${r.numbers.gpuBuffers} buffers, ${r.numbers.gpuTextures} textures, `
    + `${mb(r.numbers.gpuBytes)}`)
    .concat([`no-WebGL form: ${f("no-webgl")?.note ?? "not run"}`]);
  case "motion": return [`reduced-motion form: `
    + `${f("reduced-motion")?.note ?? "not run"}`];
  case "accessibility": return [`reduced-motion: `
    + `${f("reduced-motion")?.ok ? "pass" : "fail"}`, `no-WebGL: `
    + `${f("no-webgl")?.ok ? "pass" : "fail"}`];
  case "Arabic": return ar.map((r) => `${r.id}: direction `
    + `${r.dirRtl ? "rtl" : "ltr (not switched)"}, sideways scroll `
    + `${r.overflowX ? "yes" : "no"}`);
  case "mobile": return phone.map((r) => `${r.id}: sideways scroll `
    + `${r.overflowX ? "yes" : "no"}, ${r.numbers.fpsMean} fps`);
  default: return [];
  }
}

export function sheet(source: string, runs: RunResult[],
  forms: FormCheck[], thr: RunResult[] = [], slop: SlopReport[] = [],
  widths: WidthRun[] = []): string {
  const out = [`# Judgement sheet`, ``, `Site: ${source}`, ``,
    `Numbers are measured. Scores are for the reviewer: look at the `
    + `frames and the video, then fill each heading (0 to 5) and a `
    + `line of reason.`, ``, `## Numbers`, ``,
    `| run | fps | fps p5 | LCP ms | CLS | INP ms | INP p75 | bytes `
    + `| GL bytes `
    + `| GL ctx | WebGPU bytes | sideways |`,
    `|---|---|---|---|---|---|---|---|---|---|---|---|`,
    ...runs.map(row), ``, ...throttledTable(thr, runs),
    ...slopSection(slop, widths), `## Forms`, ``,
    ...forms.map((x) => `- ${x.id}: ${x.ok ? "pass" : "FAIL"}, `
      + `${x.note} (${x.shot})`), ``, `## Scores`, ``];
  for (const h of HEADINGS) {
    out.push(`### ${h}`, ``, `- Score: `, `- Reason: `);
    for (const e of evidence(h, runs, forms, thr)) out.push(`- Measured: ${e}`);
    out.push(``);
  }
  return out.join("\n");
}

/** Each tell the page showed, and each width that broke. */
function slopSection(slop: SlopReport[], widths: WidthRun[]): string[] {
  if (slop.length === 0 && widths.length === 0) return [];
  const bad = widths.filter((w) => w.overflowX || w.clipped.length > 0);
  return [`## Generic look`, ``,
    `Deterministic checks for the look every template shares. 100 means `
    + `none seen; each tell takes off its cost.`, ``,
    ...slop.flatMap((r) => [`- ${r.page} ${r.locale}: ${r.score}/100`,
      ...r.findings.map((f) => `  - ${f.id}: ${f.saw}`)]), ``,
    `## Settled widths`, ``,
    `${WIDTHS.join(", ")} px (${SIDEWAYS} is a phone held sideways), `
    + `each rendered and shot. ${bad.length} of ${widths.length} runs `
    + `broke.`, ``,
    ...(bad.length ? [formatWidths(bad)] : []), ``];
}
