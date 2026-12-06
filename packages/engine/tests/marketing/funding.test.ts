import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingFundingNeed } from "../../src/marketing/funding";
import type { MarketingFundingInput } from "../../src/marketing/funding";

const line = (provider: string, piece: string, step: string,
  estimate: number) => ({ provider, piece, step, estimate });
const base = (over: Partial<MarketingFundingInput> = {}):
  MarketingFundingInput => ({
  lines: [line("voice", "p1", "a", 300), line("video", "p1", "b", 1000),
    line("video", "p2", "c", 500)],
  pieces: [{ id: "p1", estimate: 1300 }, { id: "p2", estimate: 500 }],
  balances: [], settings: { attemptsPerStep: 2, pieceCeilingFactor: 2 },
  ...over });
const run = (o?: Partial<MarketingFundingInput>) => {
  const r = marketingFundingNeed(base(o));
  if (!r.ok) throw new Error(r.code);
  return r.providers;
};
const code = (o: Partial<MarketingFundingInput>) => {
  const r = marketingFundingNeed(base(o));
  return r.ok ? "ok" : r.code;
};

describe("marketingFundingNeed", () => {
  it("holds the estimate and one second attempt per provider", () => {
    const r = run({ balances: [{ provider: "video", balance: 2000 }] });
    expect(r).toEqual([
      { provider: "video", estimated: 1500, secondAttemptRoom: 1500,
        mustHold: 3000, balance: 2000, short: 1000 },
      { provider: "voice", estimated: 300, secondAttemptRoom: 300,
        mustHold: 600, balance: null, short: 600 }]);
  });
  it("is nothing short when the balance holds enough", () => {
    const r = run({ balances: [{ provider: "video", balance: 9999 },
      { provider: "voice", balance: 600 }] });
    expect(r.map((p) => p.short)).toEqual([0, 0]);
  });
  it("is bound by the piece's ceiling when attempts are many", () => {
    // 4 attempts: steps bound 4x1300=5200; ceiling 2x1300=2600 is less.
    const r = run({ settings: { attemptsPerStep: 4, pieceCeilingFactor: 2 },
      pieces: [{ id: "p1", estimate: 1300 }, { id: "p2", estimate: 500 }] });
    const video = r.find((p) => p.provider === "video")!;
    const voice = r.find((p) => p.provider === "voice")!;
    // p1: 2600 shared 1000:300 -> video ceil(2000), voice ceil(600);
    // p2: 1000 all video.
    expect(video.mustHold).toBe(3000);
    expect(voice.mustHold).toBe(600);
  });
  it("is bound by the steps when they are the smaller bound", () => {
    const r = run({ settings: { attemptsPerStep: 2, pieceCeilingFactor: 9 } });
    expect(r.find((p) => p.provider === "voice")!.mustHold).toBe(600);
  });
  it("rounds the shares up to a millionth", () => {
    const r = run({ lines: [line("a", "p1", "x", 1), line("b", "p1", "y", 1),
      line("c", "p1", "z", 1)], pieces: [{ id: "p1", estimate: 1 }],
    settings: { attemptsPerStep: 2, pieceCeilingFactor: 1 } });
    expect(r.map((p) => p.mustHold)).toEqual([1, 1, 1]);
  });
  it("refuses bad settings, amounts, pieces and duplicate steps", () => {
    const s = (a: number, f: number) => ({ attemptsPerStep: a,
      pieceCeilingFactor: f });
    expect(code({ settings: s(0, 2) })).toBe("bad-attempts");
    expect(code({ settings: s(2, 0) })).toBe("bad-factor");
    expect(code({ lines: [line("a", "p1", "x", 1.5)] })).toBe("bad-amount");
    expect(code({ balances: [{ provider: "a", balance: -1 }] }))
      .toBe("bad-amount");
    expect(code({ lines: [line("a", "p9", "x", 1)] })).toBe("unknown-piece");
    expect(code({ lines: [line("a", "p1", "x", 1), line("b", "p1", "x", 1)] }))
      .toBe("duplicate-step");
    expect(code({ lines: [line("a", "p1", "x", Number.MAX_SAFE_INTEGER),
      line("a", "p1", "y", Number.MAX_SAFE_INTEGER)],
    pieces: [{ id: "p1", estimate: Number.MAX_SAFE_INTEGER }] }))
      .toBe("too-large");
    expect(code({})).toBe("ok");
  });
  it("never asks for less than the estimate, nor more than the rules " +
    "let a piece spend", () => {
    fc.assert(fc.property(
      fc.integer({ min: 1, max: 5 }), fc.integer({ min: 1, max: 5 }),
      fc.array(fc.record({ provider: fc.constantFrom("a", "b", "c"),
        estimate: fc.integer({ min: 0, max: 10 ** 6 }) }),
      { minLength: 1, maxLength: 8 }),
      fc.integer({ min: 0, max: 10 ** 6 }),
      (n, f, ls, pieceEst) => {
        const lines = ls.map((l, i) => ({ ...l, piece: "p1",
          step: `s${i}` }));
        const r = marketingFundingNeed({ lines,
          pieces: [{ id: "p1", estimate: pieceEst }], balances: [],
          settings: { attemptsPerStep: n, pieceCeilingFactor: f } });
        if (!r.ok) throw new Error(r.code);
        const total = r.providers.reduce((a, p) => a + p.mustHold, 0);
        const est = lines.reduce((a, l) => a + l.estimate, 0);
        const bound = Math.min(est * n, pieceEst * f);
        expect(total).toBeGreaterThanOrEqual(Math.min(bound, bound));
        expect(total).toBeLessThanOrEqual(
          Math.max(bound, est) + r.providers.length);
        for (const p of r.providers) {
          expect(p.mustHold).toBeGreaterThanOrEqual(
            p.estimated + p.secondAttemptRoom);
          expect(p.mustHold).toBeGreaterThanOrEqual(p.estimated);
        }
      }));
  });
});
