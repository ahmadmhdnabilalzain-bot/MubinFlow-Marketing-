// FIX-INTEG-2 item 2: platform names stay in Latin letters, in every
// text a client reads (the order texts, the report, the preview mail,
// the alarm notice). A planted Arabic spelling is caught by the scan.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import arStore from "../../../org/client-arabic/ar.json";
import { alertWords } from "../src/ads-crisis";
import { notYours } from "../src/ads-order-texts";
import { adsPreviewOver, standInCreatives } from "../src/ads-preview";
import type { AdsPlan } from "../src/ads-ports";
import { reportWords, type MonthReport } from "../src/ads-report";
import { pausedWords } from "../src/ads-run";
import { queuedMessages } from "../src/client-messages";
import { PLATFORM_KEYS, platformAds, platformName }
  from "../src/platform-names";
import { memoryRecords } from "../src/records";
import { C, ORDER, START } from "./ads-kit";

// The Arabic spellings the owner's clients do not use for a platform.
export const ARABIC_SPELLINGS = ["فيسبوك", "فيس بوك", "إنستغرام",
  "انستغرام", "إنستجرام", "تيك توك", "جوجل", "غوغل", "سناب شات",
  "سناب", "لينكدإن", "لينكد إن", "بنترست", "بينترست", "ميتا", "إكس"];
const LATIN = ["Facebook", "Instagram", "TikTok", "Google", "Snapchat",
  "LinkedIn", "X", "Pinterest"];
const clean = (t: string) => {
  for (const w of ARABIC_SPELLINGS) expect(t).not.toContain(w);
};

describe("platform names are in Latin letters", () => {
  it("every platform name, in both languages", () => {
    for (const p of PLATFORM_KEYS) {
      const n = platformName(p)!;
      clean(n.en); clean(n.ar);
      expect(LATIN.some((l) => n.ar.includes(l))).toBe(true);
      clean(platformAds(p).ar);
    }
    expect(platformName("myspace")).toBeUndefined();
  });
  it("the filed Arabic of the group holds Latin names only", () => {
    const g = (arStore as Record<string, Record<string, unknown>>)
      .platforms!;
    for (const [k, v] of Object.entries(g)) {
      const t = ([] as string[]).concat(v as string | string[]).join("");
      clean(t);
      if (k !== "ads" && k !== "adsAll") {
        expect(LATIN.some((l) => t.includes(l))).toBe(true);
      }
    }
  });
  it("the order, pause and alarm texts name the platform in Latin", () => {
    for (const p of PLATFORM_KEYS) {
      const pp = { platform: p, adAccountId: "a", dailyAed: 10, days: 3,
        totalAed: 30 };
      for (const w of [notYours(p), alertWords(p, 2, false),
        pausedWords(p, "days", 20, pp),
        pausedWords(p, "unreadable", 20, pp)]) {
        clean(w.en); clean(w.ar);
      }
      expect(notYours(p).ar).toContain(platformName(p)!.ar);
      expect(alertWords(p, 2, false).ar).toContain(platformName(p)!.ar);
    }
  });
  it("the month report names every platform in Latin", () => {
    const tot = { reach: 100, clicks: 10, spendAed: 50, conversions: 2 };
    const rep = { client: C, order: ORDER, from: "2026-12-02",
      to: "2027-01-01", before: { from: "2026-11-01", to: "2026-12-01" },
      rows: PLATFORM_KEYS.map((p) => ({ platform: p, before: null,
        now: tot, change: {} })), spentAed: 350, approvedAed: 1000,
      pausedAt: [], madeAt: START } as unknown as MonthReport;
    const w = reportWords(rep);
    clean(w.en); clean(w.ar);
    for (const p of PLATFORM_KEYS) {
      expect(w.ar).toContain(platformName(p)!.ar);
    }
  });
  it("the preview mail to the client names the platform in Latin",
    async () => {
      const plan: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
        totalAed: 3000, startDate: "2026-12-02", platforms: [
          { platform: "meta", adAccountId: "m", dailyAed: 50, days: 30,
            totalAed: 1500 },
          { platform: "tiktok", adAccountId: "t", dailyAed: 50, days: 30,
            totalAed: 1500 }] };
      const records = memoryRecords();
      const e = { records, host: { ports: { notify: { put: async () =>
        ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
      const door = adsPreviewOver(e as never, standInCreatives,
        () => START);
      await door.show(C, ORDER, plan);
      const mail = (await queuedMessages(records, C))[0]!;
      clean(mail.en); clean(mail.ar);
      expect(mail.ar).toContain("TikTok");
    });
});

describe("the source holds no Arabic spelling of a platform", () => {
  const SRC = path.join(__dirname, "..", "src");
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".ts"));
  it("scans every file of the service", () => {
    expect(files.length).toBeGreaterThan(30);
    for (const f of files) {
      clean(fs.readFileSync(path.join(SRC, f), "utf8"));
    }
  });
  it("a planted spelling is caught", () => {
    expect(() => clean("export const x = 'إعلانات فيسبوك';")).toThrow();
  });
});
