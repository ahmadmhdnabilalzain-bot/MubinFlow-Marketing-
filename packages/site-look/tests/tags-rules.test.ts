import { describe, expect, it } from "vitest";
import { choiceOf } from "../src/tags-consent";
import { buildReport, type Run } from "../src/tags-report";
import { classify, googleKind } from "../src/tags-rules";

describe("naming a request as a vendor's", () => {
  it("names the four vendors' scripts and events", () => {
    expect(classify("https://connect.facebook.net/en_US/fbevents.js"))
      .toMatchObject({ vendor: "meta", kind: "script" });
    expect(classify("https://www.facebook.com/tr/?id=123&ev=Lead&noscript=1"))
      .toMatchObject({ vendor: "meta", kind: "event", id: "123",
        event: "Lead" });
    expect(classify("https://www.googletagmanager.com/gtag/js?id=G-AB12"))
      .toMatchObject({ vendor: "google", kind: "script", id: "G-AB12" });
    expect(classify("https://region1.google-analytics.com/g/collect"
      + "?v=2&tid=G-AB12&en=page_view&gcs=G100")).toMatchObject({
      vendor: "google", kind: "event", id: "G-AB12", consent: "G100" });
    expect(classify("https://analytics.tiktok.com/i18n/pixel/events.js"
      + "?sdkid=C123")).toMatchObject({ vendor: "tiktok", id: "C123" });
    expect(classify("https://sc-static.net/scevent.min.js"))
      .toMatchObject({ vendor: "snapchat", kind: "script" });
    expect(classify("https://tr.snapchat.com/p?pid=abc&ev=PAGE_VIEW"))
      .toMatchObject({ vendor: "snapchat", kind: "event", id: "abc" });
  });

  it("leaves other requests and bad addresses alone", () => {
    expect(classify("https://example.com/tr?id=1")).toBeNull();
    expect(classify("https://evilfacebook.com/tr?id=1")).toBeNull();
    expect(classify("not an address")).toBeNull();
  });

  it("names Google ids by their prefix", () => {
    expect(googleKind("GTM-ABC")).toBe("tag-manager");
    expect(googleKind("G-ABC")).toBe("ga4");
    expect(googleKind("AW-1")).toBe("ads");
    expect(googleKind("UA-1-1")).toBe("universal-analytics");
  });
});

describe("the words of a banner's choices", () => {
  it("reads English and Arabic", () => {
    expect(choiceOf("Accept all")).toBe("accept");
    expect(choiceOf("Reject all")).toBe("reject");
    expect(choiceOf("Necessary only")).toBe("reject");
    expect(choiceOf("Manage preferences")).toBe("manage");
    expect(choiceOf("قبول الكل")).toBe("accept");
    expect(choiceOf("رفض الكل")).toBe("reject");
    expect(choiceOf("إعدادات الخصوصية")).toBe("manage");
    expect(choiceOf("Read more")).toBe("other");
  });
});

const state = (o: object = {}) => ({ banner: true, tool: null,
  controls: [{ label: "OK", choice: "accept" as const,
    layer: "first" as const }], mode: { default: [], update: [] },
globals: [] as string[], ...o });
const hit = (vendor: "google" | "meta", consent: string | null) => ({
  vendor, kind: "event" as const, id: "G-1", event: null, address: "x",
  consent });

describe("the report of what was seen", () => {
  it("does not count a Google hit that says storage is denied", () => {
    const run: Run = { pressed: "OK", state: state(),
      seen: [{ when: "before", hit: hit("google", "G100") }] };
    const r = buildReport("p", run, null);
    expect(r.tags[0]).toMatchObject({ vendor: "google",
      beforeChoice: false });
    expect(r.issues.map((i) => i.code)).not.toContain("fires-before-choice");
  });

  it("flags a hit before the choice and keeps its wording plain", () => {
    const run: Run = { pressed: "OK", state: state(),
      seen: [{ when: "before", hit: hit("meta", null) }] };
    const r = buildReport("p", run, null);
    expect(r.issues[0]).toMatchObject({ code: "fires-before-choice",
      level: "fix" });
    expect(JSON.stringify(r)).not.toMatch(/compliant|certified|legal\b/);
  });
});
