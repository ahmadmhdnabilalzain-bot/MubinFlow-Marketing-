// Finds a hand-off to an operator or a person in source text (LEDGER
// 4qp): a "next: operator" fallback, a notice addressed to an
// operator, or a person actor filed for timed work.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const BAD: [RegExp, string][] = [
  [/next:\s*["'`]operator["'`]/, "next: operator"],
  [/kind:\s*["'`]operator["'`]/, "a notice kind of operator"],
  [/["'`]operator-advice["'`]/, "operator advice"],
  [/\bnotifyOperator\b|\bask(?:ForOperator|Operator)\b/, "asks operator"],
  [/by:\s*\{\s*kind:\s*["'`]person["'`]/, "a person actor"],
  [/to:\s*\{\s*kind:\s*["'`]operator["'`]/, "to the operator"],
];

/** What is wrong in one text, in words; [] when clean. */
export function operatorProblems(text: string): string[] {
  return BAD.filter(([re]) => re.test(text)).map(([, w]) => w);
}

/** Every .ts source under the folders with a problem: file and why. */
export function scanFolders(dirs: string[]): string[] {
  const hits: string[] = [];
  for (const d of dirs) {
    for (const f of readdirSync(d, { recursive: true }) as string[]) {
      if (!f.endsWith(".ts")) continue;
      const p = operatorProblems(readFileSync(path.join(d, f), "utf8"));
      if (p.length > 0) hits.push(`${f}: ${p.join(", ")}`);
    }
  }
  return hits;
}
