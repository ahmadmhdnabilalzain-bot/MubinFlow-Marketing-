import { describe, expect, it } from "vitest";
import { chromium } from "playwright-core";
import { findChromium } from "../src/chromium";
import { marketingReadVitals, marketingVitalsBands } from "../src/vitals";

describe("the bands of the vitals", () => {
  it("cuts at the published thresholds", () => {
    const at = (lcpMs: number | null, cls: number, ttfbMs: number) =>
      marketingVitalsBands({ lcpMs, cls, ttfbMs });
    expect(at(2500, 0.1, 800)).toEqual({ lcp: "good", cls: "good",
      ttfb: "good" });
    expect(at(2501, 0.101, 801)).toEqual({ lcp: "needs work",
      cls: "needs work", ttfb: "needs work" });
    expect(at(4001, 0.251, 1801)).toEqual({ lcp: "poor", cls: "poor",
      ttfb: "poor" });
    expect(at(null, 0, 0).lcp).toBeNull();
  });
});

const exe = findChromium();
const d = exe === null ? describe.skip : describe;

d("the vitals read in a real page", () => {
  it("reads an LCP, a shift of zero and a first byte", async () => {
    const b = await chromium.launch({ executablePath: exe!,
      args: ["--no-sandbox"] });
    try {
      const page = await b.newPage();
      await page.route("http://vitals.test/", (r) => r.fulfill({
        contentType: "text/html", body: "<h1>Hello</h1><p>"
          + "A short page with some text in it.</p>" }));
      await page.goto("http://vitals.test/");
      const v = await page.evaluate(marketingReadVitals, 500);
      expect(v.lcpMs).toBeGreaterThan(0);
      expect(v.cls).toBe(0);
      expect(v.ttfbMs).toBeGreaterThanOrEqual(0);
    } finally { await b.close(); }
  });
});
