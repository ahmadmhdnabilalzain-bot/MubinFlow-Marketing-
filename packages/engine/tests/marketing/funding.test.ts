import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingFundingNeed } from "../../src/marketing/funding";

const lines = [{ provider: "voice", estimate: 300 },
  { provider: "video", estimate: 1000 }, { provider: "video", estimate: 500 }];

describe("marketingFundingNeed", () => {
  it("holds the estimate and one second attempt for each provider", () => {
    const r = marketingFundingNeed({ lines, attemptsPerStep: 2,
      balances: [{ provider: "video", balance: 2000 }] });
    expect(r).toEqual({ ok: true, providers: [
      { provider: "video", estimated: 1500, secondAttemptRoom: 1500,
        mustHold: 3000, balance: 2000, short: 1000 },
      { provider: "voice", estimated: 300, secondAttemptRoom: 300,
        mustHold: 600, balance: null, short: 600 }] });
  });
  it("is nothing short when the balance holds enough", () => {
    const r = marketingFundingNeed({ lines, attemptsPerStep: 2,
      balances: [{ provider: "video", balance: 9999 },
        { provider: "voice", balance: 600 }] });
    expect(r.ok && r.providers.map((p) => p.short)).toEqual([0, 0]);
  });
  it("takes the attempts from its argument", () => {
    const r = marketingFundingNeed({ lines, attemptsPerStep: 3,
      balances: [] });
    expect(r.ok && r.providers[0]!.mustHold).toBe(4500);
  });
  it("refuses bad attempts and bad amounts", () => {
    const c = (o: object) => {
      const r = marketingFundingNeed({ lines, attemptsPerStep: 2,
        balances: [], ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(c({ attemptsPerStep: 0 })).toBe("bad-attempts");
    expect(c({ lines: [{ provider: "a", estimate: 1.5 }] }))
      .toBe("bad-amount");
    expect(c({ balances: [{ provider: "a", balance: -1 }] }))
      .toBe("bad-amount");
  });
  it("always asks for at least estimate plus room", () => {
    fc.assert(fc.property(fc.array(fc.record({
      provider: fc.constantFrom("a", "b", "c"),
      estimate: fc.integer({ min: 0, max: 10 ** 9 }) })),
    fc.integer({ min: 1, max: 5 }), (ls, n) => {
      const r = marketingFundingNeed({ lines: ls, balances: [],
        attemptsPerStep: n });
      if (!r.ok) throw new Error(r.code);
      for (const p of r.providers) {
        expect(p.mustHold).toBeGreaterThanOrEqual(
          p.estimated + p.secondAttemptRoom);
      }
    }));
  });
});
