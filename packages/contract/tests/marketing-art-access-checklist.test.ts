import { marketingClientArabicShown } from "../src/marketing-arabic-in";
import { describe, expect, it } from "vitest";
import {
  MarketingAccessChecklist,
} from "../src/marketing-art-access-checklist";
import {
  MARKETING_ACCESS_LINES, MARKETING_SETUP_ITEMS,
  MarketingClientSettings,
} from "../src/marketing-product-client";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("access-checklist");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingAccessChecklist, withPath(good, p, v));

describe("access-checklist", () => {
  it("accepts the pack's example", () => {
    const r = MarketingAccessChecklist.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no platform blocks", "body.platformAccess", []],
    ["a method outside the list", "body.platformAccess.0.method", "login"],
    ["an access date in words", "body.rulesForThisClient.accessDueBy",
      "mid December"],
    ["a status that needs a date", "body.platformAccess.0.status",
      { state: "granted" }],
    ["a date on a status that has none", "body.platformAccess.1.status",
      { state: "blocked", date: "2026-12-07" }],
    ["a missing offboarding", "body.offboarding", undefined],
    ["an exception that is not dated", "body.exceptions.0.date", "today"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "body.platformAccess.0.status"
      || p === "body.platformAccess.1.status" ? `${p}.date` : p;
    expect(path(p, value)).toBe(want);
  });
});

describe("access-checklist: the client's own people may be not known", () => {
  const nk = { notKnown: "The owner names them", askedOf: "the owner" };
  it.each([
    "body.rulesForThisClient.grantsAccess",
    "body.rulesForThisClient.assetOwner",
    "body.platformAccess.0.owner",
  ])("takes not known, with who is asked, at %s", (p) => {
    expect(path(p, nk)).toBe("");
  });
});

describe("the set-up screen is the access checklist (4o)", () => {
  it("shows one item for each line, no more and no fewer", () => {
    const shown = MARKETING_SETUP_ITEMS.map((i) => i.line);
    expect([...shown].sort()).toEqual([...MARKETING_ACCESS_LINES].sort());
    expect(new Set(shown).size).toBe(shown.length);
  });
  it("names every item in English and in Arabic", () => {
    for (const i of MARKETING_SETUP_ITEMS) {
      expect(i.en.length, i.line).toBeGreaterThan(2);
      // 4me: Arabic shows once its group has a gate record; until
      // then the English stands in its place
      if (marketingClientArabicShown("contract-marketing-product-client")) {
        expect(i.ar, i.line).toMatch(/[؀-ۿ]/);
      } else expect(i.ar, i.line).toBe(i.en);
    }
  });
  it("keeps the five settings as choices, never free text (4br)", () => {
    const ok = { client: "c-1", replies: null, arabicCheck: true,
      offers: "yes", leads: "whatsapp", focus: "uae", comments: "client",
      considerArabic: false, changedAt: "2026-12-16T08:00:00Z" };
    expect(MarketingClientSettings.safeParse(ok).success).toBe(true);
    for (const k of ["offers", "leads", "focus", "messages", "comments"]) {
      const free = { ...ok, [k]: "tell me more about it" };
      expect(MarketingClientSettings.safeParse(free).success, k)
        .toBe(false);
    }
  });
});
