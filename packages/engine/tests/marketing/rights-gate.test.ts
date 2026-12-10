import { describe, expect, it } from "vitest";
import { rightsGate } from "../../src/marketing/rights-gate";

const rec = (o: Record<string, unknown> = {}) => ({
  id: "r1", kind: "stock-licence", subjectId: "img-1", holder: "Studio",
  scope: { platforms: "all", territories: ["AE", "SA"], media: "all" },
  start: "2026-01-01", end: "2027-12-31", proofRef: "files/r1.pdf", ...o });
const permit = (o: Record<string, unknown> = {}) => rec({ id: "p1",
  kind: "creator-permit", scheme: "uae-advertiser-permit",
  subjectId: "cr-1", scope: { platforms: ["instagram", "tiktok"],
  territories: ["AE"], media: ["organic", "paid"] }, ...o });
const use = (o: Record<string, unknown> = {}) => ({ platform: "instagram",
  country: "AE", medium: "organic", date: "2026-12-20",
  subjectIds: ["img-1"], ...o });
const codes = (a: ReturnType<typeof rightsGate>) =>
  a.ok ? a.findings.map((f) => `${f.subjectId}:${f.code}`) : [a.code];

describe("rightsGate", () => {
  it("passes a covered asset", () => {
    const a = rightsGate([rec()], use());
    expect(a).toEqual({ ok: true, within: true, findings: [] });
  });
  it("names an asset with no record", () => {
    const a = rightsGate([rec()], use({ subjectIds: ["img-2"] }));
    expect(codes(a)).toEqual(["img-2:no-record"]);
    expect(a.ok && a.within).toBe(false);
  });
  it("refuses platform, territory and medium outside the scope", () => {
    const r = rec({ scope: { platforms: ["facebook"],
      territories: ["AE"], media: ["web"] } });
    expect(codes(rightsGate([r], use({ country: "SA" })))).toEqual([
      "img-1:platform-out", "img-1:territory-out", "img-1:medium-out"]);
  });
  it("accepts worldwide territory", () => {
    const r = rec({ scope: { platforms: "all", territories: ["worldwide"],
      media: "all" } });
    expect(rightsGate([r], use({ country: "KW" })).ok).toBe(true);
  });
  it("refuses before the start and after the end", () => {
    expect(codes(rightsGate([rec()], use({ date: "2025-12-31" }))))
      .toEqual(["img-1:not-started"]);
    expect(codes(rightsGate([rec({ end: "2026-12-19" })], use())))
      .toEqual(["img-1:expired"]);
  });
  it("warns 30 days before expiry, not 31", () => {
    const w = rightsGate([rec({ end: "2027-01-19" })], use());
    expect(codes(w)).toEqual(["img-1:expires-soon"]);
    expect(w.ok && w.within).toBe(true);
    expect(codes(rightsGate([rec({ end: "2027-01-20" })], use())))
      .toEqual([]);
  });
  it("reads a run over several days to its last day", () => {
    const r = rec({ end: "2026-12-25" });
    expect(codes(rightsGate([r], use({ until: "2026-12-31" }))))
      .toEqual(["img-1:expired"]);
  });
  it("lets a licence with no end stand", () => {
    expect(rightsGate([rec({ end: null })], use()).ok).toBe(true);
  });
  it("needs a creator permit of the scheme for the country", () => {
    const u = use({ subjectIds: ["cr-1"], country: "SA" });
    expect(codes(rightsGate([permit()], u))).toContain(
      "cr-1:scheme-out");
    expect(rightsGate([permit()], use({ subjectIds: ["cr-1"] })))
      .toEqual({ ok: true, within: true, findings: [] });
    const sa = permit({ scheme: "saudi-mawthooq",
      scope: { platforms: ["instagram"], territories: ["SA"],
        media: "all" } });
    expect(rightsGate([sa], u).ok && (rightsGate([sa], u) as
      { within: boolean }).within).toBe(true);
  });
  it("passes when a second record covers what the first does not", () => {
    const old = rec({ id: "r0", end: "2026-06-01" });
    const a = rightsGate([old, rec()], use());
    expect(a).toEqual({ ok: true, within: true, findings: [] });
  });
  it("refuses bad input", () => {
    expect(codes(rightsGate([rec({ proofRef: " " })], use())))
      .toEqual(["invalid-request"]);
    expect(codes(rightsGate([rec({ end: "2025-01-01" })], use())))
      .toEqual(["invalid-request"]);
    expect(codes(rightsGate([permit({ scheme: undefined })], use())))
      .toEqual(["invalid-request"]);
    expect(codes(rightsGate([rec()], use({ platform: "myspace" }))))
      .toEqual(["invalid-request"]);
    expect(codes(rightsGate([rec()], use({ until: "2026-12-01" }))))
      .toEqual(["invalid-request"]);
  });
});
