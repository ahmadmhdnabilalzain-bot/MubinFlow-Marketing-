import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingIsSilenceProof, marketingSilenceProof, marketingSilenceVerdict,
  MARKETING_SILENCE_MAX_HOURS, type MarketingSilenceFacts,
} from "../../src/marketing/silence";

const T0 = Date.parse("2026-12-06T08:00:00Z");
const at = (h: number) => new Date(T0 + h * 3_600_000).toISOString();
const base = (over: Partial<MarketingSilenceFacts> = {}):
  MarketingSilenceFacts => ({ artifact: "design-deliverable",
  step: "client-approve", shownAt: at(0), now: at(30), regulated: false,
  ...over });
const hours = fc.double({ min: 0, max: 2000, noNaN: true });
const NOT_PIECES = ["agency-recommendation", "period-budget",
  "budget-allocation", "marketing-strategy", "content-calendar"];

describe("silence approves a piece", () => {
  it("after the default window, not at it", () => {
    expect(marketingSilenceVerdict(base({ now: at(24) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    const v = marketingSilenceVerdict(base({ now: at(24.5) }));
    expect(v).toEqual({ approved: true, window: 24, hoursWaited: 24.5 });
  });

  it("uses the client's own window", () => {
    expect(marketingSilenceVerdict(base({ window: 48, now: at(30) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ window: 48, now: at(50) })))
      .toMatchObject({ approved: true, window: 48 });
  });

  it("never when the window is never, at any wait", () => {
    fc.assert(fc.property(hours, (h) => {
      const v = marketingSilenceVerdict(base({ window: "never",
        now: at(h) }));
      expect(v).toMatchObject({ approved: false, why: "window-never" });
    }));
  });

  it("never for a client whose public pieces a person releases", () => {
    fc.assert(fc.property(hours, fc.oneof(fc.constant(undefined),
      fc.integer({ min: 1, max: 720 })), (h, w) => {
      const v = marketingSilenceVerdict(base({ regulated: true,
        now: at(h), ...(w === undefined ? {} : { window: w }) }));
      expect(v.approved).toBe(false);
    }));
  });

  it("never for a document that is not a piece", () => {
    fc.assert(fc.property(fc.constantFrom(...NOT_PIECES), hours, (a, h) => {
      expect(marketingSilenceVerdict(base({ artifact: a, now: at(h) }))
        .approved).toBe(false);
    }));
  });

  it("never on the plan's own screen", () => {
    expect(marketingSilenceVerdict(base({ planScreen: true,
      now: at(500) })).approved).toBe(false);
  });

  it("is monotone: once approved, a later time approves too", () => {
    fc.assert(fc.property(hours, hours, fc.integer({ min: 1, max: 720 }),
      (a, b, w) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const first = marketingSilenceVerdict(base({ window: w,
          now: at(lo) }));
        const later = marketingSilenceVerdict(base({ window: w,
          now: at(hi) }));
        if (first.approved) expect(later.approved).toBe(true);
      }));
  });

  it("approves only when the wait is longer than the window", () => {
    fc.assert(fc.property(hours, fc.integer({ min: 1, max: 720 }),
      (h, w) => {
        const v = marketingSilenceVerdict(base({ window: w, now: at(h) }));
        if (v.approved) {
          expect(h).toBeGreaterThan(w);
          expect(v.hoursWaited).toBeGreaterThan(w - 1 / 60);
          expect(v.window).toBe(w);
        } else if (v.why === "not-yet") expect(h).toBeLessThanOrEqual(w);
      }));
  });

  it("never when time runs backwards or cannot be read", () => {
    expect(marketingSilenceVerdict(base({ shownAt: at(5), now: at(1) }))
      .approved).toBe(false);
    expect(marketingSilenceVerdict(base({ shownAt: "soon" })).approved)
      .toBe(false);
    expect(marketingSilenceVerdict(base({ now: "" })).approved).toBe(false);
  });

  it("never with a window the rule does not accept", () => {
    for (const w of [0, -3, Number.NaN, Infinity,
      MARKETING_SILENCE_MAX_HOURS + 1]) {
      expect(marketingSilenceVerdict(base({ window: w, now: at(900) }))
        .approved).toBe(false);
    }
  });

  it("a release follows only an approval that was silence", () => {
    expect(marketingSilenceVerdict(base({ step: "release" })))
      .toMatchObject({ approved: false, why: "no-approval-by-silence" });
    expect(marketingSilenceVerdict(base({ step: "release",
      approvedBySilence: true })).approved).toBe(true);
  });

  it("never throws, on any input", () => {
    fc.assert(fc.property(fc.anything(), (x) => {
      const v = marketingSilenceVerdict(x as never);
      expect(typeof v.approved).toBe("boolean");
    }));
  });

  it("its proof is told from a person's", () => {
    expect(marketingIsSilenceProof(marketingSilenceProof(24, 30)))
      .toBe(true);
    expect(marketingIsSilenceProof("Sam approved it")).toBe(false);
    expect(marketingIsSilenceProof(undefined)).toBe(false);
  });
});
