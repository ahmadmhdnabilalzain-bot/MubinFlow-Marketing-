import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type {
  MarketingCapability, MarketingOutputProfile,
} from "@payroll/contract";
import {
  marketingCheckSuppliedRightSize, marketingFitsProfile, marketingRightSize,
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
const MULTI: MarketingOutputProfile = { ...HD, width: 720, height: 1280,
  format: "mp4", allowedFormats: ["mp4", "webm"] };
const caps = [cap("instagram", "reel", HD), cap("tiktok", "feed", SM),
  cap("x", "clip", MULTI), cap("linkedin", "feed", { ...SM,
    format: "webm" }),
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
    const r = sized([dest("instagram", "reel"), dest("x", "clip")]);
    expect(r.rightSize).toMatchObject({ width: 1080, height: 1920,
      frameRate: 30, lengthSeconds: 60,
      sound: { channels: 2, sampleRateHz: 44100 } });
  });
  it("allows only the formats every destination takes", () => {
    const r = sized([dest("instagram", "reel"), dest("x", "clip")]);
    expect(r.rightSize.format).toBe("mp4");
    expect(r.rightSize.allowedFormats).toEqual(["mp4"]);
    expect(marketingFitsProfile({ ...HD, format: "webm" }, r.rightSize))
      .toMatchObject({ code: "format-not-allowed" });
  });
  it("refuses destinations that share no format", () => {
    const r = marketingRightSize({ capabilities: caps,
      destinations: [dest("instagram", "reel"), dest("tiktok", "feed")] });
    expect(r).toMatchObject({ ok: false, code: "no-common-format" });
    expect(r.ok ? "" : r.message).toMatch(/groups/);
  });
  it("cuts each destination to its own ceiling", () => {
    const r = sized([dest("instagram", "reel"), dest("x", "clip")]);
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
    dest("x", "clip")]).rightSize;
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
  it("refuses a profile with a bad number", () => {
    expect(marketingFitsProfile({ ...HD, width: Number.NaN }, right))
      .toMatchObject({ code: "bad-profile" });
    expect(marketingFitsProfile({ ...HD, width: -1 }, right))
      .toMatchObject({ code: "bad-profile" });
  });
  it("passes no job that a destination cannot take", () => {
    const fmts = ["mp4", "mov", "webm"] as const;
    const keys = [["instagram", "reel"], ["tiktok", "feed"], ["x", "clip"],
      ["linkedin", "feed"]] as const;
    fc.assert(fc.property(
      fc.subarray([...keys], { minLength: 1 }), fc.constantFrom(...fmts),
      (subset, format) => {
        const d = subset.map(([p, pl]) => dest(p, pl));
        const r = marketingRightSize({ destinations: d, capabilities: caps });
        if (!r.ok) return;
        const job = { ...r.rightSize, format };
        if (marketingFitsProfile(job, r.rightSize).ok) {
          for (const c of r.cuts) {
            const ok = new Set([c.profile.format,
              ...(c.profile.allowedFormats ?? [])]);
            expect(ok.has(format)).toBe(true);
          }
        }
      }));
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

describe("a supplied right size is checked against the destinations", () => {
  const d = [dest("instagram", "reel"), dest("x", "clip")];
  it("accepts the one the engine works out", () => {
    const rightSize = sized(d).rightSize;
    expect(marketingCheckSuppliedRightSize({ destinations: d,
      capabilities: caps, supplied: rightSize })).toMatchObject({ ok: true });
  });
  it("refuses a larger one an agent made up", () => {
    const rightSize = { ...sized(d).rightSize, width: 4000, height: 7000 };
    expect(marketingCheckSuppliedRightSize({ destinations: d,
      capabilities: caps, supplied: rightSize }))
      .toMatchObject({ ok: false, code: "right-size-mismatch" });
  });
  it("refuses a smaller one as well", () => {
    const rightSize = { ...sized(d).rightSize, frameRate: 24 };
    expect(marketingCheckSuppliedRightSize({ destinations: d,
      capabilities: caps, supplied: rightSize }))
      .toMatchObject({ ok: false, code: "right-size-mismatch" });
  });
  it("passes on the refusal of the destinations themselves", () => {
    expect(marketingCheckSuppliedRightSize({ destinations: [],
      capabilities: caps, supplied: HD }))
      .toMatchObject({ ok: false, code: "no-destinations" });
  });
});
