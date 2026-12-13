// arabic-check.json and arabic-check.md, with the crops beside them.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CheckResult, Finding } from "./types";

function where(f: Finding): string {
  const w = f.where;
  const bits = [`line ${w.line + 1}`, `offset ${w.index}`];
  if (w.selector) bits.unshift(w.selector);
  if (w.size) bits.push(`${w.size} px`);
  return bits.join(", ");
}

function findingLine(f: Finding): string {
  const crop = f.crop ? ` ([crop](${f.crop}))` : "";
  return `- **${f.kind}** (${f.level}): ${f.message}. `
    + `\`${f.where.span.replace(/`/g, "")}\` at ${where(f)}${crop}`;
}

export function toMarkdown(r: CheckResult): string {
  const rows = r.readBack.map((s) => `| ${s.size} | ${s.read}/${s.words} `
    + `| ${(s.ratio * 100).toFixed(0)}% | ${s.status} |`);
  const out = ["# Arabic check", "",
    `Verdict: **${r.verdict}**`, ""];
  if (r.reasons.length) out.push(...r.reasons.map((x) => `- ${x}`), "");
  if (rows.length) {
    out.push("## Read-back", "", "| Size px | Words read | Ratio | Status |",
      "| --- | --- | --- | --- |", ...rows, "");
  }
  out.push("## Findings", "");
  out.push(...(r.findings.length ? r.findings.map(findingLine)
    : ["None."]), "", "## Limits", "", ...r.limits.map((x) => `- ${x}`),
    "", "Checked by automated readers: OCR, HarfBuzz shaping and page "
      + "inspection.", "");
  return out.join("\n");
}

/** Write the report and its crops into `dir`. */
export function writeReport(dir: string, r: CheckResult,
  crops: Map<string, Buffer>): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "arabic-check.json"),
    JSON.stringify(r, null, 2) + "\n");
  writeFileSync(join(dir, "arabic-check.md"), toMarkdown(r));
  const used = new Set(r.findings.map((f) => f.crop));
  for (const [name, png] of crops) {
    if (used.has(name)) writeFileSync(join(dir, name), png);
  }
}
