import { describe, expect, it } from "vitest";
import { marketingKeptBrandFaults } from "../src/brand-kept";
import { marketingEngineFaults } from "../src/engine-checks";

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
