import { describe, expect, it } from "vitest";
import { consent } from "@payroll/marketing-site-runtime";
import {
  sha256, email, phoneDigits, metaEvent, 
  decide, fromSiteConsent, type Consent,
} from "../src";

const NOW = 1_800_000_000;
const ok: Consent = {
  ad_storage: "granted", analytics_storage: "granted",
  ad_user_data: "granted", ad_personalization: "granted",
};
const ev = {
  name: "purchase", eventId: "evt-12345678", time: NOW - 60,
  url: "https://shop.example/thanks", value: 120, currency: "aed",
  transactionId: "T-1", items: [{ id: "sku1", quantity: 2, price: 60 }],
  contact: {
    email: "  an-invented.user@gmail.com ", phone: "050 123 4567",
    firstName: "Sara", country: "AE",
  },
  signals: { fbp: "fb.1.1.2", gaClientId: "123.456", gaSessionId: "99" },
};
const cfg = {
  meta: { pixelId: "111", accessToken: "tok" },
  ga4: { measurementId: "G-ABC", apiSecret: "sec" },
};
const calls: { url: string; body: unknown }[] = [];

describe("hashing", () => {
  it("normalises then hashes", () => {
    expect(sha256("a@b.com")).toHaveLength(64);
    expect(email("  A@B.com ")).toBe("a@b.com");
    expect(email("t.u@gmail.com", true)).toBe("tu@gmail.com");
    expect(phoneDigits("050 123 4567")).toBe("971501234567");
    expect(phoneDigits("+971 50 123 4567")).toBe("971501234567");
    expect(phoneDigits("12")).toBe("");
  });
});

describe("consent", () => {
  it("treats missing as denied", () => {
    expect(decide(undefined, "meta").ok).toBe(false);
    expect(decide({ ad_storage: "granted" }, "ga4").ok).toBe(false);
  });
});

describe("platforms", () => {
  it("builds the Meta event with the shared id", () => {
    const m = metaEvent(ev as never, ok);
    expect(m.event_id).toBe("evt-12345678");
    expect(m.event_name).toBe("Purchase");
    expect(m.user_data.em).toBe(sha256("an-invented.user@gmail.com"));
    expect(m.user_data.ph).toBe(sha256("971501234567"));
    expect(m.custom_data.currency).toBe("AED");
    expect(m.user_data.fbp).toBe("fb.1.1.2");
  });
});


describe("site consent", () => {
  const cookie = (c: Record<string, boolean>) =>
    `a=1; ${consent.COOKIE_NAME}=${consent.encode(consent.decide(c))}`;
  const gate = (header: string, p: "meta" | "ga4") =>
    decide(fromSiteConsent(consent.fromCookieHeader(header)), p);
  it("maps analytics and marketing to the Google names", () => {
    const a = fromSiteConsent(consent.decide({ analytics: true }));
    expect(a).toEqual({ analytics_storage: "granted",
      ad_storage: "denied", ad_user_data: "denied",
      ad_personalization: "denied" });
    const m = fromSiteConsent(consent.decide({ marketing: true }));
    expect(m).toEqual({ analytics_storage: "denied",
      ad_storage: "granted", ad_user_data: "granted",
      ad_personalization: "granted" });
  });
  it("denies undecided, missing and malformed", () => {
    const none = { analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied" };
    expect(fromSiteConsent(consent.undecided())).toEqual(none);
    expect(fromSiteConsent(null)).toEqual(none);
    expect(fromSiteConsent(undefined)).toEqual(none);
    expect(fromSiteConsent(consent.fromCookieHeader("mf_consent=%7B")))
      .toEqual(none);
  });
  it("runs cookie header to the gate's decision", () => {
    expect(gate(cookie({ analytics: true }), "ga4").ok).toBe(true);
    expect(gate(cookie({ analytics: true }), "meta").ok).toBe(false);
    expect(gate(cookie({ marketing: true }), "meta").ok).toBe(true);
    expect(gate(cookie({ marketing: true }), "ga4").ok).toBe(false);
    expect(gate("", "meta").ok).toBe(false);
    expect(gate("", "ga4").ok).toBe(false);
  });
});
