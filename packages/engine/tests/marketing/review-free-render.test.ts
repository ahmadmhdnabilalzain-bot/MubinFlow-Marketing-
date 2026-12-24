// LEDGER 4k: no third paid make by anybody. A free render costs nothing,
// so the operator's release still allows it, and nothing else does.
import { describe, expect, it } from "vitest";
import { marketingMayAttempt, type MarketingAttemptRequest }
  from "../../src/marketing/attempts";

const by = { userId: "op", name: "Op", role: "operator" as const };
const release = { release: "rel1", piece: "p1", step: "s1",
  signedBy: by } as never;
const two = [0, 1].map(() => ({ piece: "p1", step: "s1",
  state: "succeeded" as const, cost: 0 }));
const ask = (over: Partial<MarketingAttemptRequest>) =>
  marketingMayAttempt({ piece: "p1", step: "s1", declaredSteps:
    [{ id: "s1" }], history: two, pieceEstimate: 100, callEstimate: 0,
  settings: { attemptsPerStep: 2, pieceCeilingFactor: 2 }, ...over });

describe("a third render", () => {
  it("that is free is allowed by the operator's release", () => {
    expect(ask({ release })).toMatchObject({ ok: true, attemptNumber: 3 });
  });
  it("that is free is refused with no release", () => {
    expect(ask({})).toMatchObject({ ok: false, code: "third-attempt" });
  });
  it("that costs anything is refused even with a release", () => {
    expect(ask({ release, callEstimate: 1 }))
      .toMatchObject({ ok: false, code: "third-attempt" });
  });
});
