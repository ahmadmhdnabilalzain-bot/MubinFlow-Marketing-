import { describe, expect, it } from "vitest";
import { FIELD_NAMES, pageSpeed } from "../src";
import { json, rig, scripted } from "./kit";

const NOW = "2026-12-06T10:00:00Z";
const answer = (field = true) => json(200, {
  id: "https://shop.test/", analysisUTCTimestamp: "2026-12-06T09:59:00Z",
  lighthouseResult: { categories: { performance: { score: 0.82 } },
    audits: { "first-contentful-paint": { numericValue: 1200,
      numericUnit: "millisecond" }, "largest-contentful-paint": {
      numericValue: 2600, numericUnit: "millisecond" } } },
  ...(field ? { loadingExperience: { metrics: {
    LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2400, category: "FAST" } },
  overall_category: "FAST" } } : {}) });
const A = { address: "https://shop.test/", view: "mobile" as const };

describe("pagespeed", () => {
  it("refuses a key until the header is known to be read", async () => {
    const { options } = await rig();
    const s = scripted(() => answer());
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW });
    const r: any = await p.run("c", A);
    expect(r).toMatchObject({ ok: false, code: "not-offered" });
    expect(r.message).toContain("not found");
    expect(s.seen).toHaveLength(0);
  });
  it("reads lab and field with the key in the header", async () => {
    const { options, key } = await rig();
    const s = scripted(() => answer());
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW,
      headerRead: { pagespeed: true } });
    const r: any = await p.run("c", A);
    expect(r.report.lab.score).toBe(0.82);
    expect(r.report.lab.metrics["first-contentful-paint"]).toEqual({
      value: 1200, unit: "millisecond" });
    expect(r.report.field).toMatchObject({ scope: "page",
      overall: "FAST" });
    expect(r.report.notRead.map((n: any) => n.what)).toContain(
      "lab total-blocking-time");
    const q = s.seen[0]!;
    expect(q.url).toContain("strategy=MOBILE");
    expect(q.url).not.toContain(key);
    expect(q.headers["x-goog-api-key"]).toBe(key);
  });
  it("names real-visitor figures not given", async () => {
    const { options } = await rig();
    const s = scripted(() => answer(false));
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW,
      headerRead: { pagespeed: true } });
    const r: any = await p.run("c", A);
    expect(r.report.field).toBeNull();
    expect(r.report.notRead.map((n: any) => n.what)).toContain(
      "real-visitor figures");
  });
  it("keyless sends no key and asks for none", async () => {
    const { options } = await rig([]);
    const s = scripted(() => answer());
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW,
      keyless: true });
    const r: any = await p.run("c", { ...A, view: "desktop" });
    expect(r.ok).toBe(true);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBeUndefined();
    expect(s.seen[0]!.url).toContain("strategy=DESKTOP");
  });
  it("refuses a bad address or view before any call", async () => {
    const { options } = await rig();
    const s = scripted();
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW,
      headerRead: { pagespeed: true } });
    for (const address of ["ftp://x.test", "not a url",
      "https://u:p@x.test/"]) {
      expect(await p.run("c", { address, view: "mobile" }))
        .toMatchObject({ code: "invalid-input" });
    }
    expect(await p.run("c", { address: "https://x.test",
      view: "tablet" as any })).toMatchObject({ code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("a call that gets no answer is data, not a throw", async () => {
    const { options } = await rig();
    const p = pageSpeed({ ...options, now: () => NOW,
      headerRead: { pagespeed: true },
      http: async () => { throw new Error("socket closed"); } });
    expect(await p.run("c", A)).toMatchObject({ ok: false,
      code: "provider-error" });
  });
});

describe("time to first byte", () => {
  it("is on the adapter's list of field names", () => {
    expect(FIELD_NAMES).toContain("EXPERIMENTAL_TIME_TO_FIRST_BYTE");
  });
});
