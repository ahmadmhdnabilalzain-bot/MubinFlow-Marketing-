import type { Finding, Kind } from "./types";

export type Result = "fail" | "fix_and_pass" | "no_signs_found";

export interface Verdict {
  result: Result;
  reasons: string[];
  signs: number;
  families: number[];
}

const isSign = (f: Finding): boolean => f.family !== undefined;

/** The ai-tells verdict: thresholds are ours (skills/taste/ai-tells.md).
 * "no_signs_found" never means clean: the swap question and the signs a
 * rule cannot see are still the reader's. */
export function verdict(findings: Finding[], words: number,
  kind: Kind): Verdict {
  const signs = findings.filter(isSign);
  const families = [...new Set(signs.map((f) => f.family!))]
    .sort((a, b) => a - b);
  const reasons: string[] = [];
  if (families.includes(9)) reasons.push("a sign from family 9");
  if (signs.length > 0 && (kind === "headline" || kind === "hook")) {
    reasons.push(`a sign in a ${kind}`);
  }
  if (kind === "caption" && signs.some((f) => f.line === 1)) {
    reasons.push("a sign in the first line of a caption");
  }
  if (families.length >= 3) reasons.push("signs from 3 or more families");
  const per = words < 150 ? 50 : 100;
  if (signs.length > words / per) {
    reasons.push(`more than one sign per ${per} words`);
  }
  const result: Result = signs.length === 0 ? "no_signs_found"
    : reasons.length > 0 ? "fail" : "fix_and_pass";
  return { result, reasons, signs: signs.length, families };
}
