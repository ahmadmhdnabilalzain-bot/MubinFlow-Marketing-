import { describe, expect, it } from "vitest";
import { marketingKeptBrandFaults } from "../src/brand-kept";
import { marketingArabicApproved } from "../src/approve";
import { marketingEngineFaults } from "../src/engine-checks";
import { CLEAN, NOW, PASS, rewrite, seat } from "./kit";

const brand = { name: "Rasid", spellings: ["راصد"] };
const f = (ar: string, en?: string) =>
  marketingKeptBrandFaults([{ id: "x", ar, ...(en ? { en } : {}) }], brand);

describe("a brand kept in Latin letters (LEDGER 4pu)", () => {
  it("passes copy that holds the brand as written", () => {
    expect(f("افتح تطبيق Rasid الآن", "Open Rasid now")).toEqual([]);
  });
  it("finds a planted transliteration, with or without marks", () => {
    expect(f("افتح تطبيق راصد الآن")).toHaveLength(1);
    expect(f("افتح تطبيق رَاصِد الآن")).toHaveLength(1);
  });
  it("finds a line that names the brand in English only", () => {
    const r = f("افتح التطبيق الآن", "Open Rasid now");
    expect(r).toHaveLength(1);
    expect(r[0]!.message).toMatch(/as written/);
  });
  it("is part of the engine faults when a kept brand is given", () => {
    const lines = [{ id: "x", ar: "افتح تطبيق راصد الآن" }];
    expect(marketingEngineFaults(lines).length).toBe(0);
    expect(marketingEngineFaults(lines, brand).length).toBe(1);
  });
});

const mf = (ar: string) => marketingKeptBrandFaults(
  [{ id: "x", ar }], { name: "MubinFlow" });

describe("4pu: a brand name is not transliterated", () => {
  it("4pu: lets the Latin brand through", () => {
    expect(mf("افتح MubinFlow الآن")).toEqual([]);
    expect(mf("منصة MubinFlow - Marketing للتسويق")).toEqual([]);
  });
  it("4pu: refuses a transliteration with no spelling listed", () => {
    for (const ar of ["افتح مبين فلو الآن", "مُبِين فلو", "مبينفلو",
      "ومبين فلو", "موبين فلو", "مبين - فلو للتسويق"]) {
      expect(mf(ar), ar).toHaveLength(1);
    }
  });
  it("4pu: leaves the plain Arabic word alone", () => {
    expect(mf("بيان مبين وواضح")).toEqual([]);
  });
  it("4pu: the live gate holds copy that transliterates", async () => {
    const go = (ar: string, keptBrand: { name: string }) =>
      marketingArabicApproved({ subject: "t", keptBrand,
        lines: [{ id: "a", ar }] },
      { editor: seat("e", "sonnet", [PASS]), second: seat("s", "opus",
        [PASS]), writer: seat("w", "sonnet", [rewrite("a", "افتح مبين فلو")]),
      now: NOW, runTools: async () => CLEAN });
    const brand = { name: "MubinFlow" };
    const bad = await go("افتح مبين فلو الآن", brand);
    expect(bad.approved).toBe(false);
    expect(bad.record.rounds[0]!.engineFaults.map((f) => f.message).join())
      .toMatch(/transliteration/);
    expect((await go("افتح MubinFlow الآن", brand)).approved).toBe(true);
  });
});
