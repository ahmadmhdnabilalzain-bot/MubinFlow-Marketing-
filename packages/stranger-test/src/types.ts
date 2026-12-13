// Shared shapes of the stranger test: the brief, one check, the result.
export type Verdict = "passed" | "failed" | "unsure";

/** What the mark is meant to be. Blind viewers never see it. */
export type Brief = {
  /** The name the mark should read as. */
  name: string;
  /** The sector the mark should place, in a word or two. */
  sector: string;
  /** Other words that count as the same sector. */
  sectorWords?: string[];
  /** The feeling words the mark is meant to carry. */
  feelings: string[];
  /** The language of the name; default "en". */
  lang?: "en" | "ar";
};

/** One check with the evidence its verdict rests on. */
export type Check = {
  id: "silhouette" | "confusion" | "read-back" | "viewers" | "guide";
  title: string; verdict: Verdict; summary: string; evidence: unknown;
};

export type StrangerResult = {
  verdict: Verdict; name: string; checks: Check[];
  /** Total of the model calls, in millionths of a dollar. */
  costMicros: number;
};

/** Worst of the verdicts: any failed fails; any unsure is unsure. */
export function worst(vs: Verdict[]): Verdict {
  if (vs.includes("failed")) return "failed";
  return vs.includes("unsure") || vs.length === 0 ? "unsure" : "passed";
}
