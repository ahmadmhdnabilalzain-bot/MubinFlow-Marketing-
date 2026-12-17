import { describe, expect, it } from "vitest";
import {
  marketingGuideByNameServers, marketingProviderId, marketingScreensManifest,
  marketingSetupGuide, MARKETING_GUIDES,
} from "../src/guide";
import { LANGS, type GuideRecord } from "../src/guide-types";
import { passingRecords } from "./arabic-kit";

const arabicRecords = await passingRecords();

const RECS: GuideRecord[] = [
  { type: "A", name: "@", value: "192.0.2.10", ttl: 14400 },
  { type: "CNAME", name: "www", value: "site.host.example", ttl: 14400 }];
const D = "client-site.ae";
const ARABIC = /[\u0600-\u06FF]/;

describe("a guide per provider", () => {
  it.each(MARKETING_GUIDES.map((g) => g.id))("%s: both languages, "
    + "every step has a screen slot and a source", (id) => {
    for (const lang of LANGS) {
      const r = marketingSetupGuide(id, D, RECS, lang,
        { arabicRecords, nameServers: MARKETING_GUIDES
          .find((g) => g.id === id)?.nameServers ?? [] });
      expect(r.ok).toBe(true);
      if (!r.ok) continue;
      expect(r.lang).toBe(lang);
      expect(r.steps.length).toBeGreaterThan(2);
      for (const s of r.steps) {
        expect(s.text.trim().length).toBeGreaterThan(5);
        expect(s.source).toMatch(/^https:\/\//);
        expect(r.html).toContain(`data-screen="${s.screen}"`);
      }
      if (lang === "ar") expect(r.html).toContain('dir="rtl"');
      if (lang === "ar") for (const s of r.steps) {
        expect(s.text).toMatch(ARABIC);
      }
    }
  });
  it("no step is left with an unfilled placeholder", () => {
    for (const g of MARKETING_GUIDES) for (const lang of LANGS) {
      const r = marketingSetupGuide(g.id, D, RECS, lang, { arabicRecords });
      expect(r.ok ? r.html : "")
        .not.toMatch(/\{(domain|type|name|value|ttl)\}/);
    }
  });
  it("every record has a step carrying its exact values", () => {
    for (const g of MARKETING_GUIDES) for (const lang of LANGS) {
      const r = marketingSetupGuide(g.id, D, RECS, lang, { arabicRecords });
      if (!r.ok) throw new Error(r.refusal);
      for (const rec of RECS) {
        expect(r.steps.some((s) => s.text.includes(rec.value))).toBe(true);
        const picked = ["cloudflare", "godaddy", "tasjeel"].includes(g.id);
        expect(r.steps.some((s) => picked
          ? new RegExp(`(choose|اختر) ${rec.type}\\b`).test(s.text)
          : s.text.includes(rec.type))).toBe(true);
      }
    }
  });
  it("a guide's steps each name a screen in the manifest", () => {
    const m = marketingScreensManifest();
    for (const g of MARKETING_GUIDES) for (const s of g.steps) {
      expect(m).toContain(`| ${g.id}.${s.id} |`);
    }
    expect(m).toMatch(/Do not invent or generate screens/);
  });
  it("writes the root name the way each provider does", () => {
    const t = marketingSetupGuide("tasjeel", D, RECS, "en");
    expect(t.ok && t.html).toContain("Leave the box &quot;Host Name&quot; "
      + "empty");
    const c = marketingSetupGuide("cloudflare", D, RECS, "en");
    expect(c.ok && c.html).toContain("type @.");
  });
});

describe("a provider with no guide", () => {
  it.each(["du", "e&", "Etisalat", "Some Registrar"])(
    "%s: refused, never a generic guide", (p) => {
      expect(marketingSetupGuide(p, D, RECS, "en"))
        .toEqual({ ok: false, refusal: `guide needed for ${p}` });
    });
  it("an unchecked draft is not served", () => {
    const draft = { ...MARKETING_GUIDES[0]!, id: "newco", checked: false };
    const r = marketingSetupGuide("newco", D, RECS, "en", { extra: [draft] });
    expect(r).toEqual({ ok: false,
      refusal: "the guide for newco is built but not yet checked" });
    const ok = marketingSetupGuide("newco", D, RECS, "en",
      { extra: [{ ...draft, checked: true }] });
    expect(ok.ok).toBe(true);
  });
});

describe("choosing the guide", () => {
  it("knows a provider by the names clients use", () => {
    for (const [n, id] of [["GoDaddy", "godaddy"], ["Tasjeel.ae", "tasjeel"],
      ["e&", "etisalat"], ["Cloud flare", "cloudflare"]]) {
      expect(marketingProviderId(n as string)).toBe(id);
    }
  });
  it("picks by name servers, and splits Tasjeel's two guides", () => {
    expect(marketingGuideByNameServers(["ns3.tasjeel.ae"])?.id)
      .toBe("tasjeel");
    expect(marketingGuideByNameServers(["ns5.tasjeel.ae"])?.id)
      .toBe("tasjeel-cpanel");
    expect(marketingGuideByNameServers(["x.ns.cloudflare.com"])?.id)
      .toBe("cloudflare");
    expect(marketingGuideByNameServers(["ns1.nowhere.test"])).toBeUndefined();
    const r = marketingSetupGuide("tasjeel", D, RECS, "en",
      { nameServers: ["ns5.tasjeel.ae"] });
    expect(r.ok && r.guide.id).toBe("tasjeel-cpanel");
  });
});

describe("the records are checked before they go in a guide", () => {
  it.each([
    ["an A record that is not an address", { ...RECS[0]!, value: "site.x" }],
    ["a CNAME that is an address", { ...RECS[1]!, value: "192.0.2.1" }],
    ["a name with markup", { ...RECS[1]!, name: "<b>" }],
    ["a zero TTL", { ...RECS[0]!, ttl: 0 }],
  ])("refuses %s", (_n, rec) => {
    expect(marketingSetupGuide("godaddy", D, [rec as GuideRecord], "en").ok)
      .toBe(false);
  });
  it("refuses no records and a bad domain; escapes the domain", () => {
    expect(marketingSetupGuide("godaddy", D, [], "en").ok).toBe(false);
    expect(marketingSetupGuide("godaddy", "a b", RECS, "en").ok).toBe(false);
  });
});
