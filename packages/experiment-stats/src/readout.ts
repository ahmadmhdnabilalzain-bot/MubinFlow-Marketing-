// One readout per test: the checks first, then the numbers, then the
// plain statement of what can and cannot be said.
import { z } from "zod";
import { conversionArm, valueArm, type ArmStats } from "./arms";
import { bayesConversion, bayesMeans, type BayesResult } from "./bayesian";
import { welch, type FrequentistResult } from "./frequentist";
import { sampleRatioMismatch, type SrmResult } from "./srm";

const counts = z.object({
  visitors: z.number().int().min(2),
  conversions: z.number().int().min(0),
});
const values = z.object({ values: z.array(z.number()).min(2) });

export const ReadoutInput = z.object({
  kind: z.enum(["conversion", "revenue"]),
  control: z.union([counts, values]),
  treatment: z.union([counts, values]),
  plannedSplit: z.array(z.number().positive()).length(2).optional(),
  alpha: z.number().gt(0).lt(0.5).default(0.05),
});
export type ReadoutInput = z.input<typeof ReadoutInput>;

export type Readout = {
  srm: SrmResult;
  frequentist: FrequentistResult;
  bayesian: BayesResult;
  verdict: "blocked" | "treatment-better" | "control-better" | "no-call";
  notes: string[];
};

function arm(a: z.infer<typeof counts> | z.infer<typeof values>): ArmStats {
  return "values" in a ? valueArm(a.values)
    : conversionArm(a.visitors, a.conversions);
}

export function readout(raw: ReadoutInput): Readout {
  const input = ReadoutInput.parse(raw);
  const c = arm(input.control);
  const t = arm(input.treatment);
  const srm = sampleRatioMismatch([c.n, t.n], input.plannedSplit);
  const freq = welch(c, t, input.alpha);
  const bayes = bayesFor(input, c, t);
  const sig = freq.pValue < input.alpha;
  const verdict = srm.mismatch ? "blocked"
    : !sig ? "no-call"
    : freq.difference > 0 ? "treatment-better" : "control-better";
  return { srm, frequentist: freq, bayesian: bayes, verdict,
    notes: notesFor(verdict, srm, freq, bayes) };
}

function bayesFor(i: z.output<typeof ReadoutInput>, c: ArmStats, t: ArmStats) {
  if (i.kind === "conversion" && "visitors" in i.control &&
      "visitors" in i.treatment) {
    return bayesConversion(i.control.visitors, i.control.conversions,
      i.treatment.visitors, i.treatment.conversions);
  }
  return bayesMeans(c, t);
}

function notesFor(
  verdict: Readout["verdict"], srm: SrmResult,
  f: FrequentistResult, b: BayesResult,
): string[] {
  const out = [srm.note];
  if (verdict === "blocked") return out;
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  out.push(`Chance the treatment is better: ${pct(b.chanceToBeat)}.`);
  if (verdict === "no-call") {
    out.push("No difference is shown yet. That is not proof of no effect: " +
      "the interval is the honest range.");
  }
  if (f.relativeInterval) {
    out.push(`Relative change ${pct(f.relativeLift ?? 0)}, ` +
      `${pct(1 - f.alpha)} interval ${pct(f.relativeInterval.low)} to ` +
      `${pct(f.relativeInterval.high)}.`);
  }
  out.push("This p-value assumes one look at the end. If the test was " +
    "watched along the way, use the sequential readout instead.");
  return out;
}
