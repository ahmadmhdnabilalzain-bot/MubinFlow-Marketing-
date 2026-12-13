import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Finding } from "../src/types";

export function fixture(name: string): string {
  return readFileSync(join(__dirname, "fixtures", name), "utf8");
}

export function rules(findings: Finding[]): string[] {
  return [...new Set(findings.map((f) => f.rule))].sort();
}

export function words(findings: Finding[], rule: string): string[] {
  return findings.filter((f) => f.rule === rule).map((f) => f.words);
}
