// Paid ads management runs on eight platforms and never on Pinterest
// (LEDGER 5dk). Each has a campaign writer; Google's is its own.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ADS_PLATFORMS, MarketingAdPlatformId, MARKETING_AD_SERVES,
} from "@payroll/contract";
import { statusPlatformOf, STATUS_PLATFORMS, adsConnectIn }
  from "@payroll/marketing-connect-zernio";
import { PLATFORM_KEYS, REPLY_DOORS }
  from "@payroll/marketing-worker-service";
import { ZERNIO_WRITERS } from "../src/ads-zernio-port";
import { ZERNIO_PLATFORM } from "../src/ads-run-door";
import { CAP } from "../src/ads-zernio-words";

const ALL = ["meta", "tiktok", "snapchat", "linkedin", "x", "reddit",
  "google", "youtube"];

describe("the eight paid ads platforms", () => {
  const sorted = (a: readonly string[]) => [...a].sort();
  it("is the form's list, with a name, a reply rule and a run name", () => {
    for (const list of [ADS_PLATFORMS, PLATFORM_KEYS,
      Object.keys(REPLY_DOORS), Object.keys(ZERNIO_PLATFORM)]) {
      expect(sorted(list)).toEqual(sorted(ALL));
    }
  });
  it("has a campaign writer for each, Google by its own port", () => {
    expect(sorted([...ZERNIO_WRITERS, "google"])).toEqual(sorted(ALL));
  });
  it("connects the ads account of each", () => {
    for (const p of ALL) {
      expect(adsConnectIn({ platform: p, profileId: "pr",
        redirectUrl: "https://a.example/" }).platform)
        // a YouTube ad is bought on a Google Ads account
        .toBe(p === "youtube" ? "googleads" : `${p}ads`);
    }
  });
  it("promises no replies where there is no door", () => {
    for (const p of ["reddit", "snapchat", "youtube"] as const) {
      expect(REPLY_DOORS[p]).toEqual({ comment: false, message: false });
    }
  });
});

describe("Pinterest ads are gone and stay gone", () => {
  it("is in no list of the paid service", () => {
    const all = [...ADS_PLATFORMS, ...PLATFORM_KEYS,
      ...MarketingAdPlatformId.options,
      ...Object.keys(MARKETING_AD_SERVES), ...ZERNIO_WRITERS,
      ...Object.keys(CAP), ...STATUS_PLATFORMS];
    expect(all.filter((p) => /pinterest/i.test(p))).toEqual([]);
    expect(statusPlatformOf("pinterestads")).toBeNull();
    expect(() => adsConnectIn({ platform: "pinterest", profileId: "pr",
      redirectUrl: "https://a.example/" })).toThrow();
  });
  it("is named in no ads file", () => {
    const at = (p: string) => new URL(`../../${p}`, import.meta.url);
    const files = ["host-prod/src", "worker-service/src",
      "connect-pinterest/src"].flatMap((dir) => readdirSync(at(dir))
      .filter((f) => /^ads-.*\.ts$/.test(f)).map((f) => `${dir}/${f}`));
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => f.startsWith("connect-pinterest"))).toEqual([]);
    expect(files.filter((f) => /pinterest/i.test(readFileSync(at(f),
      "utf8")))).toEqual([]);
  });
});
