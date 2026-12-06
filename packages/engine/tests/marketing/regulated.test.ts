import { describe, expect, it } from "vitest";
import {
  MarketingRegulatedTable, marketingRegulatedFromLicence,
} from "../../src/marketing/regulated";

const TABLE = {
  sectors: [
    { sector: "pharmacy", advertising: "regulated",
      terms: { en: ["pharmacy", "medicine"], ar: ["صيدلية", "دواء"] } },
    { sector: "real-estate", advertising: "regulated",
      terms: { en: ["real estate", "property"], ar: ["عقار", "عقارات"] } },
    { sector: "finance", advertising: "regulated",
      terms: { en: ["bank", "loans"], ar: ["بنك", "قروض"] } },
    { sector: "weapons", advertising: "prohibited",
      terms: { en: ["firearms", "weapons"], ar: ["أسلحة", "سلاح"] } },
  ],
  ordinary: { en: ["restaurant", "cafe", "clothing trade"],
    ar: ["مطعم", "مقهى", "تجارة الملابس"] },
};
const run = (activities: unknown, table: unknown = TABLE) =>
  marketingRegulatedFromLicence({ activities, table });
const verdict = (a: unknown, table?: unknown) => {
  const r = run(a, table);
  return r.ok ? r.overall : r.code;
};

describe("MarketingRegulatedTable", () => {
  it("accepts the test table and refuses a bad one", () => {
    expect(MarketingRegulatedTable.safeParse(TABLE).success).toBe(true);
    const bad = [{ ...TABLE, extra: 1 },
      { ...TABLE, sectors: [{ ...TABLE.sectors[0], advertising: "maybe" }] },
      { ...TABLE, sectors: [{ ...TABLE.sectors[0],
        terms: { en: ["x"], ar: [] } }] },
      { ...TABLE, sectors: [{ ...TABLE.sectors[0],
        terms: { en: ["x"], ar: ["،،"] } }] },
      { ...TABLE, sectors: [] }, { ...TABLE, ordinary: undefined }];
    for (const t of bad) {
      expect(MarketingRegulatedTable.safeParse(t).success).toBe(false);
    }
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
    expect(verdict(["وبنك"])).toBe("unsure");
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
  const T = { ...TABLE, ordinary: { en: [...TABLE.ordinary.en,
    "general trading", "jewellery"], ar: [...TABLE.ordinary.ar] } };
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
    expect(verdict(["مطعم وبنك"], T)).toBe("unsure");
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

