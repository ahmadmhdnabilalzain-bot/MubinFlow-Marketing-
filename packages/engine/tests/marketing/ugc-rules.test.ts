import { describe, expect, it } from "vitest";
import {
  marketingUgcDeadline, marketingUgcDue, marketingUgcSilent,
  marketingUgcStrike,
} from "../../src/marketing";

describe("the UGC deadline", () => {
  it("is the posting instant plus whole days", () => {
    expect(marketingUgcDeadline("2026-12-17T09:00:00.000Z", 3))
      .toBe("2026-12-20T09:00:00.000Z");
    expect(marketingUgcDeadline("soon", 3)).toBe(null);
    expect(marketingUgcDeadline("2026-12-17T09:00:00.000Z", 0)).toBe(null);
  });
  it("waits until it passes; then lets an unpaid hold go", () => {
    const d = "2026-12-20T09:00:00.000Z";
    expect(marketingUgcDue({ now: d, deadline: d, captured: false }))
      .toBe("wait");
    expect(marketingUgcDue({ now: "2026-12-20T09:00:01.000Z", deadline: d,
      captured: false })).toBe("release");
  });
  it("never lets a taken payment go: it goes to the operator", () => {
    expect(marketingUgcDue({ now: "2026-12-30T09:00:00.000Z",
      deadline: "2026-12-20T09:00:00.000Z", captured: true }))
      .toBe("operator");
  });
});

describe("a silent creator (3 working days)", () => {
  // 2026-12-14 is a Monday; the Gulf weekend is Saturday and Sunday.
  it("is silent after three working days, not two", () => {
    expect(marketingUgcSilent({ acceptedAt: "2026-12-14T10:00:00Z",
      now: "2026-12-16T10:00:00Z" })).toBe(false);
    expect(marketingUgcSilent({ acceptedAt: "2026-12-14T10:00:00Z",
      now: "2026-12-17T10:00:00Z" })).toBe(true);
  });
  it("does not count the weekend", () => {
    expect(marketingUgcSilent({ acceptedAt: "2026-12-18T10:00:00Z",
      now: "2026-12-21T10:00:00Z" })).toBe(false);
  });
  it("counts from the creator's last word", () => {
    expect(marketingUgcSilent({ acceptedAt: "2026-12-14T10:00:00Z",
      lastWordAt: "2026-12-16T10:00:00Z", now: "2026-12-17T10:00:00Z" }))
      .toBe(false);
  });
  it("a first strike is a warning and a second a ban", () => {
    expect(marketingUgcStrike(0)).toBe("warning");
    expect(marketingUgcStrike(1)).toBe("ban");
    expect(marketingUgcStrike(4)).toBe("ban");
  });
});
