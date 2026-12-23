import { describe, expect, it } from "vitest";
import { parseIdentity } from "@payroll/marketing-brand-kit";
import { buildBusinessKit } from "../src/index";
import { secretCheck } from "../src/checks";
import { identity, rawSheet } from "./fixtures";

describe("a business name with markup characters", () => {
  it("builds a kit whose checks find the name", async () => {
    const name = "Al Noor & Sons";
    const kit = await buildBusinessKit({
      identity: parseIdentity({ ...identity, name }),
      sheet: { ...rawSheet,
        legalName: { en: `${name} LLC`, ar: "النور وأولاده" },
        tradeName: { en: name, ar: "النور وأولاده" } } });
    expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
  }, 60000);
});

describe("a held value with markup characters", () => {
  it("is found in escaped file text", () => {
    const c = secretCheck("x.html", "<p>Fish &amp; Co</p>", ["Fish & Co"]);
    expect(c.ok).toBe(false);
  });
});
