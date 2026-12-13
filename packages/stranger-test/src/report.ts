// stranger.json and stranger.md.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { StrangerResult } from "./types";

const MARK = { passed: "PASSED", failed: "FAILED", unsure: "UNSURE" };

/** The report as plain text for a reader. */
export function toMarkdown(r: StrangerResult): string {
  const head = [`# Stranger test: ${r.name}`, "",
    `Verdict: **${MARK[r.verdict]}**. Checked by automated readers.`,
    `Model cost: ${(r.costMicros / 1e6).toFixed(4)} dollars.`, "",
    "| Check | Verdict | Finding |", "| --- | --- | --- |"];
  const rows = r.checks.map((c) => `| ${c.title} | ${MARK[c.verdict]} `
    + `| ${c.summary.replace(/\|/g, "/")} |`);
  const ev = r.checks.flatMap((c) => ["", `## ${c.title}`, "",
    "```json", JSON.stringify(c.evidence, null, 1), "```"]);
  return [...head, ...rows, ...ev, ""].join("\n");
}

/** Writes both files into `dir`; returns their paths. */
export function writeReport(r: StrangerResult, dir: string):
  { json: string; md: string } {
  mkdirSync(dir, { recursive: true });
  const json = join(dir, "stranger.json"), md = join(dir, "stranger.md");
  writeFileSync(json, JSON.stringify(r, null, 2) + "\n");
  writeFileSync(md, toMarkdown(r));
  return { json, md };
}
