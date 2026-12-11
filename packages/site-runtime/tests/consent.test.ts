import { describe, expect, it } from "vitest";
import { consent } from "../src/index";

const { allows, consentMode, decide, decode, encode, fromCookieHeader,
  undecided, COOKIE_NAME } = consent;

describe("consent state", () => {
  it("allows only the necessary before any choice", () => {
    const s = undecided();
    expect(allows(s, "necessary")).toBe(true);
    for (const c of ["analytics", "marketing", "preferences"] as const) {
      expect(allows(s, c)).toBe(false);
    }
    expect(allows(null, "analytics")).toBe(false);
  });
  it("records a choice and never grants necessary-only by default", () => {
    const s = decide({ analytics: true });
    expect(s.decided).toBe(true);
    expect(allows(s, "analytics")).toBe(true);
    expect(allows(s, "marketing")).toBe(false);
  });
  it("round-trips through the cookie value", () => {
    const s = decide({ marketing: true }, new Date("2026-01-02T03:04:05Z"));
    expect(decode(encode(s))).toEqual(s);
  });
  it("treats malformed or tampered values as undecided", () => {
    for (const raw of ["", "%", "{}", encodeURIComponent("[1]"),
      encodeURIComponent(JSON.stringify({ version: 9 })),
      encodeURIComponent(JSON.stringify({ version: 1,
        decided: false, categories: { marketing: true } }))]) {
      expect(decode(raw)).toEqual(undecided());
    }
  });
  it("reads the state from a Cookie header, for server sends", () => {
    const s = decide({ analytics: true, marketing: true });
    const h = `a=1; ${COOKIE_NAME}=${encode(s)}; b=2`;
    expect(allows(fromCookieHeader(h), "marketing")).toBe(true);
    expect(allows(fromCookieHeader("a=1"), "marketing")).toBe(false);
    expect(allows(fromCookieHeader(null), "analytics")).toBe(false);
  });
  it("maps to consent-mode signals", () => {
    expect(consentMode(undecided()).ad_storage).toBe("denied");
    const m = consentMode(decide({ analytics: true }));
    expect(m.analytics_storage).toBe("granted");
    expect(m.ad_user_data).toBe("denied");
    expect(m.security_storage).toBe("granted");
  });
});
