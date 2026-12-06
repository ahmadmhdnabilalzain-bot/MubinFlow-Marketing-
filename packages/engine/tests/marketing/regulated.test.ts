import { describe, expect, it } from "vitest";
import { MarketingRegulatedSectors } from "@payroll/contract";
import {
  marketingRegulatedFromLicence,
} from "../../src/marketing/regulated";

const TABLE = {
  version: 1,
  sectors: [
    { id: "pharmacy", advertising: "regulated",
      termsEn: ["pharmacy", "medicine"], termsAr: ["صيدلية", "دواء"] },
    { id: "real-estate", advertising: "regulated",
      termsEn: ["real estate", "property"], termsAr: ["عقار", "عقارات"] },
    { id: "finance", advertising: "regulated",
      termsEn: ["bank", "loans"], termsAr: ["بنك", "قروض"] },
    { id: "weapons", advertising: "prohibited",
      termsEn: ["firearms", "weapons"], termsAr: ["أسلحة", "سلاح"] },
  ],
  ordinaryTerms: { en: ["restaurant", "cafe", "clothing trade"],
    ar: ["مطعم", "مقهى", "تجارة الملابس"] },
};
const run = (activities: unknown, table: unknown = TABLE) =>
  marketingRegulatedFromLicence({ activities, table });
const verdict = (a: unknown, table?: unknown) => {
  const r = run(a, table);
  return r.ok ? r.overall : r.code;
};

describe("the table is the contract's MarketingRegulatedSectors", () => {
  it("accepts the test table and refuses others, with a code", () => {
    expect(MarketingRegulatedSectors.safeParse(TABLE).success).toBe(true);
    const bad = [{ ...TABLE, extra: 1 },
      { ...TABLE, sectors: [{ ...TABLE.sectors[0], advertising: "maybe" }] },
      { ...TABLE, sectors: [{ ...TABLE.sectors[0], termsAr: [] }] },
      { ...TABLE, sectors: [] }, { ...TABLE, ordinaryTerms: undefined }];
    for (const t of bad) {
      expect(MarketingRegulatedSectors.safeParse(t).success).toBe(false);
      expect(verdict(["restaurant"], t)).toBe("invalid-table");
    }
  });
  it("answers prohibited as its own result, distinct from regulated", () => {
    expect(verdict(["firearms dealer"])).toBe("prohibited");
    expect(verdict(["bank"])).toBe("regulated");
  });
});

describe("marketingRegulatedFromLicence", () => {
  it("finds a regulated sector in either language", () => {
    expect(run(["Retail pharmacy"])).toMatchObject({ ok: true,
      overall: "regulated", sectors: ["pharmacy"] });
    expect(run(["بيع الدواء"])).toMatchObject({
      overall: "regulated", sectors: ["pharmacy"] });
  });
  it("finds a prohibited sector, which outranks the rest", () => {
    expect(run(["restaurant", "firearms trading", "bank"])).toMatchObject({
      overall: "prohibited", sectors: ["finance", "weapons"] });
    expect(verdict(["تجارة أسلحة"])).toBe("prohibited");
  });
  it("answers for each activity and overall", () => {
    const r = run(["restaurant", "real estate brokerage", "something odd"]);
    expect(r).toMatchObject({ ok: true, overall: "regulated",
      activities: [{ index: 0, verdict: "not-regulated" },
        { index: 1, verdict: "regulated", sectors: ["real-estate"] },
        { index: 2, verdict: "unsure" }] });
  });
  it("is not regulated only when every activity is read and ordinary", () => {
    expect(verdict(["Restaurant", "مقهى"])).toBe("not-regulated");
    expect(verdict(["Restaurant", "something odd"])).toBe("unsure");
  });
  it("is unsure, never not-regulated, when it could not read", () => {
    for (const a of [[], [""], ["  "], ["،،، !!"], ["‏"], [5],
      [null], ["restaurant", ""], "restaurant", undefined, null, {}]) {
      expect(["unsure", "invalid-input"]).toContain(verdict(a));
    }
    expect(verdict([])).toBe("unsure");
    expect(verdict([""])).toBe("unsure");
    expect(verdict(["restaurant", ""])).toBe("unsure");
  });
  it("is unsure for an activity that matches nothing", () => {
    expect(verdict(["Dealing in rare stamps"])).toBe("unsure");
  });
  it("lets a regulated term win over an ordinary one", () => {
    expect(verdict(["restaurant and pharmacy"])).toBe("regulated");
  });
  it("matches whole words, not pieces of longer words (English)", () => {
    for (const t of ["bankruptcy advice", "blank paper", "embankment works",
      "bankers' dining club", "propertyless"]) {
      expect(verdict([t])).toBe("unsure");
    }
    expect(verdict(["bank"])).toBe("regulated");
    expect(verdict(["Bank, Ltd."])).toBe("regulated");
  });
  it("matches whole words, not pieces of longer words (Arabic)", () => {
    expect(verdict(["عقارب"])).toBe("unsure");
    expect(verdict(["بنكهة"])).toBe("unsure");
    expect(verdict(["عقار"])).toBe("regulated");
    expect(verdict(["العقار"])).toBe("regulated");
    expect(verdict(["وبنك"])).toBe("regulated");
    expect(verdict(["والبنك"])).toBe("regulated");
    expect(verdict(["سلاحف"])).toBe("unsure");
  });
  it("matches phrases as a whole, in order", () => {
    expect(verdict(["real estate agent"])).toBe("regulated");
    expect(verdict(["estate of real value"])).toBe("unsure");
    expect(verdict(["real   estate"])).toBe("regulated");
  });
  it("matches after normalisation of Arabic forms and digits", () => {
    expect(verdict(["الأسلحة"])).toBe("prohibited");
    expect(verdict(["الاسلحة"])).toBe("prohibited");
    expect(verdict(["صَيْدَلِيَّة"])).toBe("regulated");
    expect(verdict(["مـطـعـم"])).toBe("not-regulated");
  });
  it("refuses a table that is not valid, and bad input", () => {
    expect(verdict(["restaurant"], { sectors: [] })).toBe("invalid-table");
    expect(verdict(["restaurant"], null)).toBe("invalid-table");
    expect(marketingRegulatedFromLicence(null)).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(verdict(Array.from({ length: 300 }, () => "restaurant")))
      .toBe("too-many-activities");
    expect(verdict(["x".repeat(5000)])).toBe("invalid-input");
  });
});

describe("one ordinary term never clears a whole activity", () => {
  const T = { ...TABLE, ordinaryTerms: { en: [...TABLE.ordinaryTerms.en,
    "general trading", "jewellery"], ar: [...TABLE.ordinaryTerms.ar] } };
  it.each([
    "banking cafe", "restaurant, money lending",
    "general trading of gold bullion and jewellery",
    "مطعم وتجارة الذهب", "مطعم ومصرف", "تجارة الملابس وصيدليات",
    "restaurant 24 hours", "cafe and unknown things",
  ])("%s is not not-regulated", (activity) => {
    expect(verdict([activity], T)).not.toBe("not-regulated");
  });
  it("is unsure when a word is left uncovered", () => {
    expect(verdict(["restaurant, money lending"], T)).toBe("unsure");
    expect(verdict(["banking cafe"], T)).toBe("unsure");
    expect(verdict(["مطعم ومصرف"], T)).toBe("unsure");
  });
  it("is regulated when a regulated term is anywhere in it", () => {
    expect(verdict(["restaurant and bank"], T)).toBe("regulated");
    expect(verdict(["مطعم وبنك"], T)).toBe("regulated");
    expect(verdict(["مطعم و بنك"], T)).toBe("regulated");
  });
  it("is not-regulated when every word is covered or a filler", () => {
    for (const a of ["restaurant and cafe", "General Trading of Jewellery",
      "the restaurant", "مطعم و مقهى", "مطعم وفي مقهى", "مطعم ومن مقهى",
      "مطعم على مقهى"]) {
      expect([a, verdict([a], T)]).toEqual([a, "not-regulated"]);
    }
  });
  it("takes the filler words from its argument", () => {
    const r = (fillers: unknown) => marketingRegulatedFromLicence({
      activities: ["restaurant and cafe"], table: T, fillers });
    expect(r(["and"])).toMatchObject({ overall: "not-regulated" });
    expect(r(["of"])).toMatchObject({ overall: "unsure" });
    expect(r([])).toMatchObject({ overall: "unsure" });
    expect(r(["،،"])).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r("and")).toMatchObject({ ok: false });
  });
  it("strips attached particles only to test for a filler", () => {
    expect(verdict(["مطعم ولمقهى"], T)).toBe("unsure");
    expect(verdict(["مطعم وللمقهى"], T)).toBe("unsure");
  });
});

describe("attached particles on regulated terms", () => {
  const T = { ...TABLE, sectors: [...TABLE.sectors, { id: "gold",
    advertising: "regulated", termsEn: ["gold"], termsAr: ["ذهب"] }] };
  it.each(["مطعم وبنك", "تجارة بالذهب", "وللذهب", "فبنك", "ولبنك",
    "للعقار", "والصيدلية", "بالدواء"])("%s is regulated", (a) => {
    expect(verdict([a], T)).toBe("regulated");
  });
  it("still matches whole words only", () => {
    for (const a of ["بنكهة", "وعقارب", "سلاحف", "بالسلاحف", "ذهبية"]) {
      expect([a, verdict([a], T)]).toEqual([a, "unsure"]);
    }
  });
  it("strips only wa and fa to test for a filler", () => {
    const r = (a: string) => marketingRegulatedFromLicence({
      activities: [a], table: T, fillers: ["عن"] });
    expect(r("مطعم لعن مقهى")).toMatchObject({ overall: "unsure" });
    expect(r("مطعم عن مقهى")).toMatchObject({ overall: "not-regulated" });
    expect(r("مطعم وعن مقهى")).toMatchObject({ overall: "not-regulated" });
    expect(r("مطعم فعن مقهى")).toMatchObject({ overall: "not-regulated" });
    expect(r("مطعم بعن مقهى")).toMatchObject({ overall: "unsure" });
  });
});

