import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_LIFECYCLE,
  MarketingServiceId,
  MarketingStatus,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import {
  marketingCanStart,
  marketingCurrent,
  marketingIsPeriodic,
} from "../../src/marketing/gates";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { marketingLifecycleRow } from "../../src/marketing/common";

const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
const WHENS = ids.flatMap((id) =>
  (marketingLifecycleRow(id)?.needsWhen ?? []).map((n) => n.whenId!));

const rowArb = (artifact: MarketingArtifactId) => fc.record({
  artifact: fc.constant(artifact),
  version: fc.integer({ min: 1, max: 3 }),
  status: fc.constantFrom(...MarketingStatus.options),
  clientApproved: fc.boolean(),
  period: fc.constantFrom("2026-10-01-31d", "2026-11-01-31d", "2026-12-01-31d"),
}) as fc.Arbitrary<MarketingHave>;

/** Rows for some artifacts, some twice, in any order. */
const haveArb = fc.subarray(ids).chain((chosen) => fc.tuple(
  fc.tuple(...chosen.map(rowArb)),
  fc.tuple(...chosen.map((a) => fc.option(rowArb(a), { nil: null }))),
)).chain(([first, second]) => {
  const all = [...first, ...second.filter((x) => x !== null)];
  return fc.shuffledSubarray(all, { minLength: all.length,
    maxLength: all.length });
}) as fc.Arbitrary<MarketingHave[]>;

describe("marketingNextSteps never proposes a start the gate refuses", () => {
  it("holds for random sets of documents and conditions", () => {
    fc.assert(fc.property(haveArb, fc.subarray(WHENS), fc.boolean(),
      (have, conditions, major) => {
        const facts = { major, conditions, client: "walk-client",
          period: "2026-12-01-31d", today: "2026-12-20", level: 1 as const,
          scope: MarketingServiceId.options.filter((x) =>
            x !== "agency-only") };
        const answer = marketingNextSteps(have, facts);
        expect(answer.ok).toBe(true);
        const steps = answer.ok ? answer.steps : [];
        for (const s of steps.filter((x) => x.kind === "start")) {
          const live = marketingCurrent(have);
          const cur = live.find((h) => h.artifact === s.artifact
            && (!marketingIsPeriodic(s.artifact)
              || (h.period === "2026-12-01-31d"
              && (s.key === undefined || h.key === s.key))));
          expect(s.version === 2 ? cur?.version === 1 : cur === undefined)
            .toBe(true);
          const version = s.version === 2 ? 2 : 1;
          expect(marketingCanStart(s.artifact, have,
            { conditions, version, scope: facts.scope,
              period: "2026-12-01-31d", week: "2026-W51" }).ok).toBe(true);
        }
        expect(marketingNextSteps(have, facts)).toEqual(answer);
      }), { numRuns: 2000 });
  }, 120_000);
});
