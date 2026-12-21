import { describe, expect, it } from "vitest";
import { ELEMENT_CATALOGUE, elementFamilies, pickElements }
  from "../catalogue";
import * as press from "../bank-press";
import * as control from "../bank-control";
import * as motion from "../bank-motion";
import * as surface from "../bank-surface";
import { cssFindings } from "./css-scan";

type Mod = Record<string, unknown>;
const css = (m: Mod): string => Object.entries(m)
  .filter(([k, v]) => k.startsWith("CSS_") && typeof v === "string")
  .map(([, v]) => v as string).join("");
const UNITS: [string, Mod][] = [["press", press], ["control", control],
  ["motion", motion], ["surface", surface]];

describe("the bank: breadth a maker can place", () => {
  const bank = ELEMENT_CATALOGUE.filter((e) => e.unit.startsWith("bank-"));

  it("adds at least 300 elements beside the earlier ones", () => {
    expect(bank.length).toBeGreaterThanOrEqual(300);
    expect(ELEMENT_CATALOGUE.length).toBeGreaterThanOrEqual(354);
  });

  it("covers at least 20 families a maker can ask for by name", () => {
    const fams = new Set(bank.map((e) => e.family));
    expect(fams.size).toBeGreaterThanOrEqual(20);
    for (const f of fams) expect(elementFamilies()).toContain(f);
    expect(pickElements({ family: "switches" }).length).toBeGreaterThan(9);
  });

  it("gives every element a distinct class, so looks never collide", () => {
    const ids = bank.map((e) => e.id.split(".")[1]!);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every element a mood, a summary and a knob", () => {
    for (const e of bank) {
      expect(e.mood.length, e.id).toBeGreaterThan(0);
      expect(e.summary.length, e.id).toBeGreaterThan(8);
      expect(e.tune.length, e.id).toBeGreaterThan(0);
    }
  });

  it("names no price (4ro) and no rival", () => {
    const text = JSON.stringify(bank);
    expect(text).not.toMatch(/\bAED\b|\bUSD\b|\$\d|price/i);
    expect(text).not.toMatch(/horizonx|aceternity|reactbits/i);
  });
});

describe.each(UNITS)("the %s styles meet the style gates", (name, mod) => {
  it("pass when read as a .css file, as a page's styles would be",
    async () => {
      expect(await cssFindings(name, css(mod))).toEqual([]);
    });
});
