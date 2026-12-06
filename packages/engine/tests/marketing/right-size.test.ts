import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type {
  MarketingCapability, MarketingOutputProfile,
} from "@payroll/contract";
import {
  marketingFitsProfile, marketingRightSize,
} from "../../src/marketing/right-size";

const cap = (platform: string, placement: string,
  outputCeiling: MarketingOutputProfile | undefined,
  offered = true): MarketingCapability => ({
  platform, placement, contentKind: "short-video", offered,
  ...(offered ? { source: { page: "https://example.com/p",
    date: "2026-12-01" } } : {}),
  limits: [], holderConfirmsEachPost: false, consentsToAsk: [],
  ...(outputCeiling ? { outputCeiling } : {}),
}) as MarketingCapability;
const HD: MarketingOutputProfile = { width: 1080, height: 1920,
  frameRate: 30, lengthSeconds: 60, format: "mp4",
  sound: { channels: 2, sampleRateHz: 44100 } };
const SM: MarketingOutputProfile = { width: 720, height: 1280,
  frameRate: 60, lengthSeconds: 30, format: "mov",
  sound: { channels: 1, sampleRateHz: 48000 } };
const caps = [cap("instagram", "reel", HD), cap("tiktok", "feed", SM),
  cap("x", "post", undefined), cap("youtube", "short", HD, false)];
const dest = (platform: string, placement: string) =>
  ({ platform, placement }) as never;
const sized = (d: ReturnType<typeof dest>[]) => {
  const r = marketingRightSize({ destinations: d, capabilities: caps });
  if (!r.ok) throw new Error(r.code);
  return r;
};

describe("marketingRightSize", () => {
  it("takes the smallest profile that serves all, per dimension", () => {
    const r = sized([dest("instagram", "reel"), dest("tiktok", "feed")]);
    expect(r.rightSize).toMatchObject({ width: 1080, height: 1920,
      frameRate: 60, lengthSeconds: 60,
      sound: { channels: 2, sampleRateHz: 48000 } });
    expect(r.rightSize.allowedFormats).toEqual(["mp4", "mov"]);
  });
  it("cuts each destination to its own ceiling", () => {
    const r = sized([dest("instagram", "reel"), dest("tiktok", "feed")]);
    expect(r.cuts.map((c) => c.profile.width)).toEqual([1080, 720]);
  });
  it("is the destination's own ceiling when there is one", () => {
    expect(sized([dest("tiktok", "feed")]).rightSize).toMatchObject(
      { width: 720, format: "mov" });
  });
  it("refuses no destinations, duplicates and missing ceilings", () => {
    const c = (d: ReturnType<typeof dest>[]) => {
      const r = marketingRightSize({ destinations: d, capabilities: caps });
      return r.ok ? "ok" : r.code;
    };
    expect(c([])).toBe("no-destinations");
    expect(c([dest("instagram", "reel"), dest("instagram", "reel")]))
      .toBe("duplicate-destination");
    expect(c([dest("x", "post")])).toBe("no-ceiling");
    expect(c([dest("youtube", "short")])).toBe("no-ceiling");
    expect(c([dest("instagram", "story")])).toBe("no-ceiling");
  });
});

describe("marketingFitsProfile", () => {
  const right = sized([dest("instagram", "reel"),
    dest("tiktok", "feed")]).rightSize;
  it("accepts a profile within the right size", () => {
    expect(marketingFitsProfile({ ...HD, frameRate: 30 }, right))
      .toEqual({ ok: true });
  });
  it("names the first dimension above it", () => {
    const r = marketingFitsProfile({ ...HD, width: 2000, height: 3000 },
      right);
    expect(r).toMatchObject({ ok: false, code: "above-right-size",
      dimension: "width" });
  });
  it("refuses a missing dimension and a format not allowed", () => {
    const { sound: _s, ...nosound } = HD;
    expect(marketingFitsProfile(nosound, right)).toMatchObject(
      { code: "missing-dimension", dimension: "sound" });
    expect(marketingFitsProfile({ ...HD, format: "webm" }, right))
      .toMatchObject({ code: "format-not-allowed" });
  });
  it("refuses a job above the right size in any dimension", () => {
    const dims = ["width", "height", "frameRate", "lengthSeconds"] as const;
    fc.assert(fc.property(fc.constantFrom(...dims),
      fc.integer({ min: 1, max: 5000 }), (dim, extra) => {
        const asked = { ...HD, frameRate: 30, [dim]: right[dim]! + extra };
        const r = marketingFitsProfile(asked, right);
        expect(r.ok).toBe(false);
      }));
  });
});
