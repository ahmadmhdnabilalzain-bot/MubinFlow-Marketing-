import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingIsSilenceProof, marketingSilenceProof, marketingSilenceVerdict,
  MARKETING_FINAL_WINDOW_HOURS, MARKETING_FIRST_WINDOW_HOURS,
  MARKETING_REMINDER_HOURS,
  MARKETING_PREVIEW_LEAD_HOURS, MARKETING_REVISION_HOURS,
  MARKETING_SILENCE_MAX_HOURS, type MarketingSilenceFacts,
} from "../../src/marketing/silence";
import { marketingIsPieceDocument } from "../../src/marketing/gates";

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
  it("4ry: 5 days, 48 h, a 24 h revision, 48 h on the final (4ft)", () => {
    expect([MARKETING_PREVIEW_LEAD_HOURS, MARKETING_FIRST_WINDOW_HOURS,
      MARKETING_REVISION_HOURS, MARKETING_FINAL_WINDOW_HOURS,
      MARKETING_REMINDER_HOURS]).toEqual([120, 48, 24, 48, 24]);
  });

  it("the first preview: after 48 h, not at it", () => {
    expect(marketingSilenceVerdict(base({ now: at(48) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ now: at(48.5) })))
      .toEqual({ approved: true, window: 48, hoursWaited: 48.5 });
  });

  it("4ry: the final preview has 48 h too, not the 24 h of 4ft", () => {
    const f = { stage: "final" as const };
    expect(marketingSilenceVerdict(base({ ...f, now: at(30) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ ...f, now: at(48) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ ...f, now: at(48.5) })))
      .toEqual({ approved: true, window: 48, hoursWaited: 48.5 });
  });

  it("a client may lengthen a window, never shorten it", () => {
    expect(marketingSilenceVerdict(base({ window: 72, now: at(60) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ window: 72, now: at(80) })))
      .toMatchObject({ approved: true, window: 72 });
    expect(marketingSilenceVerdict(base({ window: 1, now: at(30) })))
      .toMatchObject({ approved: false, why: "not-yet" });
    expect(marketingSilenceVerdict(base({ window: 1, now: at(50) })))
      .toMatchObject({ approved: true, window: 48 });
    expect(marketingSilenceVerdict(base({ stage: "final", window: 6,
      now: at(10) }))).toMatchObject({ approved: false, why: "not-yet" });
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

  it("never for the documents a client only sees (5dw)", () => {
    for (const artifact of ["budget-allocation", "creative-direction",
      "content-calendar", "community-rules", "paid-media-plan"] as const) {
      expect(marketingSilenceVerdict(base({ artifact, now: at(500) }))
        .approved, artifact).toBe(false);
    }
  });

  it("is monotone: once approved, a later time approves too", () => {
    fc.assert(fc.property(hours, hours, fc.integer({ min: 48, max: 720 }),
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
    fc.assert(fc.property(hours, fc.integer({ min: 48, max: 720 }),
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
      approvedBySilence: true, now: at(50) })).approved).toBe(true);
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

describe("the search change set (LEDGER 4ry, 4sy)", () => {
  const f = { artifact: "seo-change-set", step: "client-approve" as const,
    shownAt: "2026-12-20T08:00:00Z", regulated: false };
  it("is approved by silence after the window, like a piece", () => {
    expect(marketingSilenceVerdict({ ...f, now: "2026-12-22T08:00:00Z" })
      .approved).toBe(false);
    expect(marketingSilenceVerdict({ ...f, now: "2026-12-22T09:00:00Z" }))
      .toMatchObject({ approved: true, window: 48 });
  });
  it("is never approved by silence for a regulated client", () => {
    expect(marketingSilenceVerdict({ ...f, regulated: true,
      now: "2027-01-30T08:00:00Z" })).toMatchObject({ approved: false,
      why: "person-releases" });
  });
  it("starts no calendar slot: it is not a slot document", () => {
    expect(marketingIsPieceDocument("seo-change-set")).toBe(false);
  });
});
