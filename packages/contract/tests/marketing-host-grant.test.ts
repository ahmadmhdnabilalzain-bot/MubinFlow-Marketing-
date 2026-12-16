import { describe, expect, it } from "vitest";
import { MarketingDnsChange, MarketingHostGrant } from "../src";

const grant = { id: "g-1", client: "acme-co", jobNumber: "C-0001-J001",
  domain: "client-site.ae", provider: "GoDaddy", method: "domain-connect",
  scope: ["records"], grantedAt: "2026-12-16T10:00:00.000Z",
  expiresAt: "2026-12-17T10:00:00.000Z", openEnded: false,
  by: { kind: "client", id: "acme-co" } };
const change = { grant: "g-1", jobNumber: "C-0001-J001", seq: 1,
  at: "2026-12-16T11:00:00.000Z", kind: "record-set", scope: "records",
  recordType: "A", name: "client-site.ae", value: "192.0.2.10",
  accepted: true };
const ok = (s: { safeParse(v: unknown): { success: boolean } }, v: unknown) =>
  s.safeParse(v).success;

describe("MarketingHostGrant", () => {
  it("accepts a timed grant and an open-ended one", () => {
    expect(ok(MarketingHostGrant, grant)).toBe(true);
    const { expiresAt: _e, ...rest } = grant;
    expect(ok(MarketingHostGrant, { ...rest, openEnded: true })).toBe(true);
  });
  it.each([
    ["an end and open-ended together", { openEnded: true }],
    ["no end and not open-ended", { expiresAt: undefined }],
    ["an end before the start", { expiresAt: "2026-12-15T10:00:00.000Z" }],
    ["a revoke before the start", { revokedAt: "2026-12-15T10:00:00.000Z" }],
    ["no scope", { scope: [] }],
    ["a scope listed twice", { scope: ["records", "records"] }],
    ["an unknown scope", { scope: ["registrar"] }],
    ["an unknown method", { method: "password" }],
    ["a grant by the agent", { by: { kind: "agent", id: "x" } }],
    ["an extra field", { password: "x" }],
  ])("rejects %s", (_n, o) => {
    expect(ok(MarketingHostGrant, { ...grant, ...o })).toBe(false);
  });
});

describe("MarketingDnsChange", () => {
  it("accepts an accepted change and a refusal with its reason", () => {
    expect(ok(MarketingDnsChange, change)).toBe(true);
    expect(ok(MarketingDnsChange, { ...change, accepted: false,
      refusal: "the grant is expired" })).toBe(true);
  });
  it.each([
    ["a refusal with no reason", { accepted: false }],
    ["an accepted change with a reason", { refusal: "x" }],
    ["a line number of zero", { seq: 0 }],
    ["an unknown kind", { kind: "transfer" }],
  ])("rejects %s", (_n, o) => {
    expect(ok(MarketingDnsChange, { ...change, ...o })).toBe(false);
  });
});
