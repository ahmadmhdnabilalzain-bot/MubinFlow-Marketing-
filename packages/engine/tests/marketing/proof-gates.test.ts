import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_LIFECYCLE, MarketingStatus } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { marketingLifecycleRow } from "../../src/marketing/common";

const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
const WHENS = ids.flatMap((id) =>
  (marketingLifecycleRow(id)?.needsWhen ?? []).map((n) => n.when!));

const haveArb = fc.subarray(ids).chain((chosen) => fc.tuple(
  ...chosen.map((artifact) => fc.record({
    artifact: fc.constant(artifact),
    version: fc.integer({ min: 1, max: 3 }),
    status: fc.constantFrom(...MarketingStatus.options),
    clientApproved: fc.boolean(),
  })),
)) as fc.Arbitrary<MarketingHave[]>;

describe("marketingNextSteps never proposes a start the gate refuses", () => {
  it("holds for random sets of documents and conditions", () => {
    fc.assert(fc.property(haveArb, fc.subarray(WHENS), fc.boolean(),
      (have, conditions, major) => {
        const steps = marketingNextSteps(have, { major, conditions });
        for (const s of steps.filter((x) => x.kind === "start")) {
          expect(have.some((h) => h.artifact === s.artifact)).toBe(false);
          expect(marketingCanStart(s.artifact, have, { conditions }).ok)
            .toBe(true);
        }
        expect(marketingNextSteps(have, { major, conditions }))
          .toEqual(steps);
      }), { numRuns: 2000 });
  });
});
