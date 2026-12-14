import { describe, expect, it } from "vitest";
import {
  MARKETING_CHECK_CALLERS, MARKETING_SITE_WIDTHS, MarketingSiteCheckInput,
  MarketingSiteLookInput, MarketingWebCaptureInput,
} from "../src";

describe("site_check input", () => {
  it("takes a preview id or an address, one of them", () => {
    const ok = (x: unknown) => MarketingSiteCheckInput.safeParse(x).success;
    expect(ok({ preview: "pv_abc1" })).toBe(true);
    expect(ok({ address: "https://site.example/" })).toBe(true);
    expect(ok({})).toBe(false);
    expect(ok({ preview: "pv_abc1", address: "https://site.example/" }))
      .toBe(false);
  });

  it("never takes a free address as a preview", () => {
    const ok = (x: unknown) => MarketingSiteCheckInput.safeParse(x).success;
    expect(ok({ preview: "http://127.0.0.1:3000/" })).toBe(false);
    expect(ok({ preview: "abc" })).toBe(false);
    expect(ok({ address: "https://site.example/", path: "/x" })).toBe(false);
  });

  it("keeps a preview path on the preview", () => {
    const ok = (path: string) => MarketingSiteCheckInput.safeParse(
      { preview: "pv_abc1", path }).success;
    expect(ok("/about")).toBe(true);
    expect(ok("//evil.example/")).toBe(false);
    expect(ok("/\\evil.example")).toBe(false);
  });

  it("takes only the eight widths", () => {
    const ok = (w: number[]) => MarketingSiteCheckInput.safeParse(
      { preview: "pv_abc1", widths: w }).success;
    expect(ok([...MARKETING_SITE_WIDTHS])).toBe(true);
    expect(ok([375, 1440])).toBe(true);
    expect(ok([500])).toBe(false);
    expect(ok([])).toBe(false);
  });

  it("names the builder and the reviewer as callers", () => {
    expect([...MARKETING_CHECK_CALLERS]).toEqual(["web-developer",
      "quality-reviewer"]);
  });
});

describe("widths on web_capture and site_look", () => {
  it("keeps the old asks whole", () => {
    expect(MarketingWebCaptureInput.safeParse({
      address: "https://site.example/", phoneOnly: true }).success)
      .toBe(true);
    expect(MarketingSiteLookInput.safeParse({
      address: "https://site.example/", view: "mobile" }).success)
      .toBe(true);
  });

  it("takes widths of the eight, not with phoneOnly or a glance", () => {
    const a = "https://site.example/";
    const cap = (x: object) => MarketingWebCaptureInput.safeParse(
      { address: a, ...x }).success;
    expect(cap({ widths: [320, 1920] })).toBe(true);
    expect(cap({ widths: [333] })).toBe(false);
    expect(cap({ widths: [320], phoneOnly: true })).toBe(false);
    expect(cap({ widths: [320], glance: true })).toBe(false);
    expect(MarketingSiteLookInput.safeParse({ address: a, view: "desktop",
      widths: [768] }).success).toBe(true);
    expect(MarketingSiteLookInput.safeParse({ address: a, view: "desktop",
      widths: [100] }).success).toBe(false);
  });
});
