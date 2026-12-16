import { describe, expect, it } from "vitest";
import {
  marketingMemoryMakeAttempts, type MakeAttempt,
} from "../../../src/marketing/services/make-attempts";
import {
  SAMPLING_DEFAULT, samplingPick, samplingRisk,
} from "../../../src/marketing/services/sampling-pick";
import {
  samplingFirstAttemptReport, samplingFirstAttempts,
  SAMPLING_FIRST_ATTEMPT_AIM,
} from "../../../src/marketing/services/sampling-report";

const at = (o: Partial<MakeAttempt>): MakeAttempt => ({
  client: "c1", piece: "p1", asset: "a1", attempt: 1, kind: "image",
  key: `k${Math.random()}`, provider: "x", model: "m", prompt: "p",
  seed: 1, estimate: 1, cost: 1, state: "accepted",
  at: "2026-12-10T00:00:00Z", ...o });

describe("samplingRisk", () => {
  it("scores claims and Arabic high, plain pieces low", () => {
    expect(samplingRisk({ id: "a", claim: true, arabic: true }).level)
      .toBe("high");
    expect(samplingRisk({ id: "b" }).level).toBe("low");
    expect(samplingRisk({ id: "c", attempts: 2 }).why)
      .toContain("was redone");
  });
});

describe("samplingPick", () => {
  const pieces = [
    { id: "h", claim: true, problemSeen: true },
    ...Array.from({ length: 20 }, (_, i) => ({ id: `p${i}` })),
  ];
  it("always takes high risk, then a seeded random share", () => {
    const a = samplingPick(pieces, { ...SAMPLING_DEFAULT, seed: 5 });
    expect(a[0]).toMatchObject({ id: "h", reason: "risk" });
    expect(a.filter((x) => x.reason === "random")).toHaveLength(2);
    expect(samplingPick(pieces, { ...SAMPLING_DEFAULT, seed: 5 }))
      .toEqual(a);
    expect(new Set(a.map((x) => x.id)).size).toBe(a.length);
  });
  it("another seed can pick other pieces", () => {
    const ids = (s: number) => samplingPick(pieces,
      { rate: 0.3, floor: 1, seed: s }).map((x) => x.id).join();
    expect(new Set([1, 2, 3, 4].map(ids)).size).toBeGreaterThan(1);
  });
  it("honours the floor, a rate of 1, bad input and duplicates", () => {
    expect(samplingPick([{ id: "x" }, { id: "y" }],
      { rate: 0, floor: 1, seed: 1 })).toHaveLength(1);
    expect(samplingPick(pieces, { rate: 1, floor: 0, seed: 1 }))
      .toHaveLength(21);
    expect(samplingPick([], SAMPLING_DEFAULT)).toEqual([]);
    expect(samplingPick([{ id: "x" }, { id: "x" }],
      { rate: NaN, floor: 1, seed: 1 })).toHaveLength(1);
  });
});

describe("first-attempt share", () => {
  it("counts an asset once and leaves unsettled ones out", () => {
    const r = samplingFirstAttempts([
      at({ asset: "a" }),
      at({ asset: "b", state: "rejected" }),
      at({ asset: "b", attempt: 2 }),
      at({ asset: "c", state: "pending" }),
      at({ asset: "d", state: "made" }),
      at({ asset: "e", looked: "problem" }),
    ]);
    expect(r).toMatchObject({ assets: 3, passed: 1, meetsAim: false });
    expect(r.share).toBeCloseTo(1 / 3);
    expect(r.failed.map((f) => f.asset).sort()).toEqual(["b", "e"]);
  });
  it("is null with nothing settled and meets the aim at 9 of 10", () => {
    expect(samplingFirstAttempts([]).share).toBeNull();
    const nine = Array.from({ length: 10 }, (_, i) => at({
      asset: `a${i}`, state: i === 0 ? "failed" : "accepted" }));
    expect(samplingFirstAttempts(nine).meetsAim).toBe(true);
  });
  it("reads the store", async () => {
    const s = marketingMemoryMakeAttempts();
    await s.claim(at({ piece: "p1", key: "k1" }));
    await s.claim(at({ piece: "p2", key: "k2", state: "rejected" }));
    const r = await samplingFirstAttemptReport(s, "c1", ["p1", "p2", "p1"]);
    expect(r).toMatchObject({ assets: 2, passed: 1 });
  });
});

describe("the aim behind the line cap (4de)", () => {
  it("is nine in ten, so a line carries at most 1 / 0.9", () => {
    expect(SAMPLING_FIRST_ATTEMPT_AIM).toBe(0.9);
    expect(1 / SAMPLING_FIRST_ATTEMPT_AIM).toBeCloseTo(1.1111, 4);
    expect(1 / SAMPLING_FIRST_ATTEMPT_AIM).toBeLessThan(1.5);
  });
});
