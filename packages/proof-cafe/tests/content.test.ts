import { describe, expect, it } from "vitest";
import { COPY } from "../src/content";

const shape = (x: unknown): unknown => Array.isArray(x) ?
  x.map(shape) : x && typeof x === "object" ?
    Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) :
    typeof x;
const CODE = new Set(["dir", "kind"]); // identifiers, not words
const strings = (x: unknown): string[] => typeof x === "string" ? [x] :
  x && typeof x === "object" ? Object.entries(x)
    .filter(([k]) => !CODE.has(k)).flatMap(([, v]) => strings(v)) : [];
const ARABIC = /[؀-ۿ]/;

describe("one source, two languages", () => {
  it("has the same shape in English and Arabic", () => {
    expect(shape(COPY.ar)).toEqual(shape(COPY.en));
  });
  it("sets the direction from the language", () => {
    expect(COPY.en.dir).toBe("ltr");
    expect(COPY.ar.dir).toBe("rtl");
  });
  it("keeps prices, roast levels and numbers equal in both", () => {
    expect(COPY.ar.menu.drinks.map((d) => d.price))
      .toEqual(COPY.en.menu.drinks.map((d) => d.price));
    expect(COPY.ar.menu.beans.map((b) => b.roast))
      .toEqual(COPY.en.menu.beans.map((b) => b.roast));
    expect(COPY.ar.home.stats.map((s) => s.n))
      .toEqual(COPY.en.home.stats.map((s) => s.n));
  });
  it("has Arabic script in the Arabic copy and none in the English", () => {
    const en = strings(COPY.en).filter((s) => s !== COPY.en.switchTo);
    expect(en.some((s) => ARABIC.test(s))).toBe(false);
    const ar = strings(COPY.ar).filter((s) => s !== COPY.ar.switchTo);
    expect(ar.filter((s) => /\p{L}/u.test(s) && !ARABIC.test(s))).toEqual([]);
  });
  it("makes no claim of compliance or certification", () => {
    expect(strings(COPY).join(" ")).not.toMatch(/certif|complian|approved/i);
  });
});
