// The kit's signed fact sheet is made from the client's own intake
// answers; what is missing is named for asking, never invented (5be).
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_FLOOR_SECTORS } from "@payroll/contract";
import { parseSheet } from "../../business-kit/src/types";
import { logoSheet, type Asked, type SheetInput } from "../src/logo-sheet";

const { languagesAsked } = await import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib/social-languages.mjs")).href) as
  { languagesAsked: Asked };
const sheetFrom = (i: SheetInput) => logoSheet(i, languagesAsked);

const floor = () => ({
  contact: "Salma Al Mansoori, owner, salma@zaytoon-cafe-dubai.com",
  offer: "Coffee and Emirati breakfast for office workers in Al Quoz.",
  goal: "Look warm and premium.", whyUs: "Slow-roasted beans.",
  feel: "Warm, hand-made.",
  names: "Zaytoon Cafe / مقهى زيتون", usages: "cards, stamp",
  language: "both English and Arabic",
  publicAddress: "Warehouse 4, Street 8, Al Quoz 3, Dubai",
  publicPhone: "+971 4 555 0182, +971 50 555 0147",
  publicEmail: "hello@zaytoon-cafe-dubai.com",
  website: "https://zaytoon-cafe-dubai.com",
  about: "Slow-roasted coffee and a home-style breakfast.",
  services: "Specialty coffee, Emirati breakfast, Catering",
  cardPeople: "Salma Al Mansoori, Founder, +971 50 555 0101",
});
const made = (more: Record<string, string> = {}) => sheetFrom({
  floor: { ...floor(), ...more }, sector: "hospitality",
  confirmedAt: "2026-12-24T03:00:00Z" });

describe("the fact sheet from the intake", () => {
  it("is what the kit accepts, in the client's own words", () => {
    const r = made();
    expect(r.ok, JSON.stringify(r)).toBe(true);
    if (!r.ok) return;
    const s = parseSheet(r.sheet);
    expect(s.tradeName).toEqual({ en: "Zaytoon Cafe",
      ar: "مقهى زيتون" });
    expect(s.phones).toEqual(["+971 4 555 0182", "+971 50 555 0147"]);
    expect(s.services.map((x) => x.en)).toEqual(["Specialty coffee",
      "Emirati breakfast", "Catering"]);
    expect(r.languages).toEqual(["en", "ar"]);
    expect(s.languages).toEqual(["en", "ar"]);
    expect(r.brief.contact).toContain("Salma");
  });

  it("names every missing fact and makes nothing", () => {
    const f: Record<string, string> = floor();
    delete f["publicEmail"];
    delete f["services"];
    const r = sheetFrom({ floor: f, sector: undefined });
    expect(r).toEqual({ ok: false, missing: ["sector",
      "public email", "services"] });
  });

  // the form records its own sector words; none may stop a paid order
  it.each(MARKETING_FLOOR_SECTORS)("takes the form's sector %s", (sector) => {
    const r = sheetFrom({ floor: floor(), sector,
      confirmedAt: "2026-12-24T03:00:00Z" });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    if (r.ok) expect(() => parseSheet(r.sheet)).not.toThrow();
  });

  it("asks which language rather than assuming one", () => {
    expect(made({ language: "not sure yet" })).toEqual({ ok: false,
      missing: ["language"] });
  });

  it("reads a refused language as not chosen", () => {
    const r = made({ language: "English only, no Arabic" });
    expect(r.ok && r.languages).toEqual(["en"]);
  });

  it("holds only the languages chosen", () => {
    const r = made({ language: "English only" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.sheet.tradeName).toEqual({ en: "Zaytoon Cafe" });
  });

  it("asks for the Arabic name when Arabic is chosen", () => {
    expect(made({ names: "Zaytoon Cafe" })).toEqual({ ok: false,
      missing: ["Arabic name"] });
  });

  it("takes a licence only when its number and authority are given",
    () => {
      const r = made({ licenceNumber:
        "1184357, Dubai Department of Economy and Tourism" });
      expect(r.ok && r.sheet.licence?.number.value).toBe("1184357");
      const none = made({ licenceNumber: "yes it matches" });
      expect(none.ok && none.sheet.licence).toBe(undefined);
    });

  it("never guesses an email, phone or website it was not given", () => {
    expect(made({ publicPhone: "call us" })).toEqual({ ok: false,
      missing: ["public phone"] });
    const r = made({ website: "soon" });
    expect(r.ok && r.sheet.web).toBe(undefined);
  });
});
