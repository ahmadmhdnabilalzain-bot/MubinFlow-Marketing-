// The rubric each client-facing deliverable is passed by, from one file
// (org/deliverable-rubrics.json). A pass needs a score on every line
// and the pass mark overall; websites and social pieces take their
// lines from the creative director's rubric.
import { z } from "zod";
import data from "../../../org/deliverable-rubrics.json";
import cd from "../../../org/cd-rubric.json";

export type MarketingRubricLine = { line: string; weight: number;
  test: string; optional?: boolean };
export type MarketingRubricScore = { line: string; score: number };
export type MarketingRubricData = {
  pass: number; clientFacing: readonly string[];
  kinds: Record<string, { artifacts: readonly string[];
    cdRubric?: readonly string[];
    aspects?: readonly (readonly (string | number)[])[] }> };

const DATA = data as unknown as MarketingRubricData;

/** The lines of a kind the creative director's rubric scores; proof is
 * not applicable where the brief holds no real result. */
function cdLines(kind: string): MarketingRubricLine[] {
  const kinds = cd.kinds as Record<string, readonly string[]>;
  const weights = cd.weights as Record<string, number>;
  const words = cd.definitions as Record<string, readonly string[]>;
  return (kinds[kind] ?? []).map((a) => ({ line: a, weight: weights[a]!,
    test: words[a]!.join(" "), ...(a === "proof" ? { optional: true } : {})
  }));
}

/** Whether a client or the public sees the artifact. */
export const marketingClientFacing = (artifact: string,
  rubrics: MarketingRubricData = DATA) =>
  rubrics.clientFacing.includes(artifact);

/** The rubric of an artifact; [] where no rubric names it. */
export function marketingRubricOf(artifact: string,
  rubrics: MarketingRubricData = DATA): MarketingRubricLine[] {
  const kind = Object.values(rubrics.kinds)
    .find((k) => k.artifacts.includes(artifact));
  if (!kind) return [];
  if (kind.cdRubric) return cdLines(kind.cdRubric[0]!);
  return (kind.aspects ?? []).map(([weight, line, test]) => ({
    line: String(line), weight: Number(weight), test: String(test) }));
}

const listed = (lines: MarketingRubricLine[]) => lines
  .map((l) => `${l.line} (${l.weight}): ${l.test}`).join("; ");

/** Why a pass may not be recorded, or null. An artifact no client or
 * public sees needs none. */
export function marketingPassRefusal(artifact: string,
  scores: readonly MarketingRubricScore[] | undefined,
  rubrics: MarketingRubricData = DATA): string | null {
  if (!rubrics.clientFacing.includes(artifact)) return null;
  const lines = marketingRubricOf(artifact, rubrics);
  if (lines.length === 0) {
    return `${artifact} reaches a client and has no rubric: it cannot pass`;
  }
  const given = new Map((scores ?? []).map((s) => [s.line, s.score]));
  const stray = [...given.keys()].filter((k) =>
    !lines.some((l) => l.line === k));
  const missing = lines.filter((l) => !l.optional && !given.has(l.line));
  if (stray.length > 0 || missing.length > 0) {
    return `a pass on ${artifact} scores each rubric line from 0 to 10, in `
      + `scores as {line, score}. Its lines: ${listed(lines)}`;
  }
  const used = lines.filter((l) => given.has(l.line));
  const weight = used.reduce((t, l) => t + l.weight, 0);
  const total = used.reduce((t, l) => t + l.weight * given.get(l.line)!, 0)
    * 10 / weight;
  return total >= rubrics.pass ? null : `these scores make ${total.toFixed(0)}`
    + ` of 100 and a pass needs ${rubrics.pass}: return it with points`;
}

/** The scores a review carries, one per rubric line. */
export const MarketingRubricScores = z.array(z.strictObject({
  // bound: standard — a rubric line's own name is short.
  line: z.string().min(1).max(40),
  score: z.number().min(0).max(10),
  // bound: standard — no rubric has more lines than this.
})).max(12);
