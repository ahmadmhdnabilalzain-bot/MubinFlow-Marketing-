// Code draws no object, figure or ornament in a social picture (5bd):
// the mirror family is gone, no family page carries a doodle, texture,
// pattern or ornament, and no ready-made family reaches a client (4tj).
import { describe, expect, it } from "vitest";
import { BASE_CSS } from "../src/base-css";
import { checkDoc } from "../src/doc/check";
import { DRAWN_FAMILIES, READY_MADE } from "../src/drawn";
import { FAMILIES, familiesOf, familyOf } from "../src/families";
import { ICONS } from "../src/icons";
import { pickFamily } from "../src/pick";
import { MARKETING_ROLES, MARKETING_SECTORS } from "../src/types";

const DRAWN = [/feTurbulence/, /repeating-(linear|radial)-gradient/,
  /radial-gradient\(circle/, /<svg/, /<path/, /polygon\(50% 0/,
  /underline wavy/, /class="(tape|rings|pin|lead|sq|dots|cm|wave)\b/];

describe("no family draws", () => {
  it("holds no texture, pattern, doodle or ornament", () => {
    const bad: string[] = [];
    for (const f of FAMILIES) {
      const text = [BASE_CSS, f.css, ...MARKETING_ROLES.map((r) => f.html[r])]
        .join("\n");
      for (const re of DRAWN) if (re.test(text)) bad.push(`${f.id} ${re}`);
    }
    expect(FAMILIES.length).toBe(16);
    expect(bad).toEqual([]);
  });

  it("finds a planted drawing", () => {
    const planted = ".x{background:repeating-radial-gradient(circle,red,blue)}";
    expect(DRAWN.some((re) => re.test(planted))).toBe(true);
  });

  it("keeps only the action signs as icons", () => {
    expect(Object.keys(ICONS)).toEqual(["arrow", "swipe", "phone", "web"]);
  });

  it("refuses the mirror family, even to a studio proof", () => {
    expect(Object.keys(DRAWN_FAMILIES)).toEqual(["mirror"]);
    expect(() => familyOf("mirror", true)).toThrow(/hand mirror is drawn/);
  });

  it("gives a client no ready-made family (4tj)", () => {
    for (const s of MARKETING_SECTORS) {
      expect(familiesOf(s)).toEqual([]);
      expect(() => pickFamily(s, "x")).toThrow(/no family is offered/);
    }
    expect(() => familyOf("listing")).toThrow(READY_MADE);
    expect(familyOf("listing", true).id).toBe("listing");
  });
});

describe("a design document names no family", () => {
  const frame = { ground: "dark" };
  const planted = [{ v: 1, family: "poster", frames: [frame] },
    { v: 1, frames: [{ ...frame, family: "hearth" }] }];

  it.each(planted)("refuses a planted family name", (doc) => {
    expect(checkDoc(doc, { frames: 1 } as never)).toEqual(
      [expect.stringContaining("names no `family`")]);
  });
});
