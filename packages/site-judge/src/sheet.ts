import type { FormCheck, RunResult } from "./types";

/** The scoring headings, in the order the reviewer fills them. */
export const HEADINGS = ["concept", "craft", "motion", "3D", "type",
  "detail", "performance", "accessibility", "Arabic", "mobile"] as const;
export type Heading = typeof HEADINGS[number];

const mb = (n: number) => (n / 1048576).toFixed(2) + " MB";

function row(r: RunResult): string {
  const n = r.numbers;
  return `| ${r.id} | ${n.fpsMean} | ${n.fpsP5} | ${n.lcpMs ?? "n/a"} `
    + `| ${n.cls} | ${mb(n.totalBytes)} | ${mb(n.glBytes)} `
    + `| ${n.glContexts} | ${r.overflowX ? "yes" : "no"} |`;
}

function evidence(h: Heading, runs: RunResult[], forms: FormCheck[]):
  string[] {
  const by = (id: string) => runs.filter((r) => r.id.includes(id));
  const ar = by("-ar");
  const phone = by("phone");
  const f = (id: string) => forms.find((x) => x.id === id);
  switch (h) {
  case "performance": return runs.map((r) =>
    `${r.id}: ${r.numbers.fpsMean} fps mean, ${r.numbers.fpsP5} fps `
    + `5th-percentile, LCP ${r.numbers.lcpMs ?? "n/a"} ms, `
    + `CLS ${r.numbers.cls}, ${mb(r.numbers.totalBytes)}`);
  case "3D": return runs.map((r) => `${r.id}: WebGL contexts `
    + `${r.numbers.glContexts}, uploaded ${mb(r.numbers.glBytes)}`)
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
  forms: FormCheck[]): string {
  const out = [`# Judgement sheet`, ``, `Site: ${source}`, ``,
    `Numbers are measured. Scores are for the reviewer: look at the `
    + `frames and the video, then fill each heading (0 to 5) and a `
    + `line of reason.`, ``, `## Numbers`, ``,
    `| run | fps | fps p5 | LCP ms | CLS | bytes | GL bytes `
    + `| GL ctx | sideways |`, `|---|---|---|---|---|---|---|---|---|`,
    ...runs.map(row), ``, `## Forms`, ``,
    ...forms.map((x) => `- ${x.id}: ${x.ok ? "pass" : "FAIL"}, `
      + `${x.note} (${x.shot})`), ``, `## Scores`, ``];
  for (const h of HEADINGS) {
    out.push(`### ${h}`, ``, `- Score: `, `- Reason: `);
    for (const e of evidence(h, runs, forms)) out.push(`- Measured: ${e}`);
    out.push(``);
  }
  return out.join("\n");
}
