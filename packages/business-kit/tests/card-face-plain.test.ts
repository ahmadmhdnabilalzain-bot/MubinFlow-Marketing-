// 4tb card bans 12, 20, 86: the card face is ground, lockup and text.
// Planted: the device crop, a background image or a thick band
// returning fails here.
import { describe, expect, it } from "vitest";
import { cardHtml } from "../src/takumi-cards";
import { viewOf } from "../src/gate";
import { identity } from "./fixtures";
import { cafeSheet } from "./fixtures-more";

const faces = ["front", "back"] as const;
const BANNED = new RegExp("background-image|url\\(|gradient|border-radius|"
  + "clip-path|<pattern|<mask|<image|filter:|opacity", "i");
const BAND = /border-(bottom|top|left|right):\s*[\d.]+px/i;

describe("card face carries no arc, device or ornament", () => {
  for (const face of faces) {
    it(`${face}: no image, gradient, pattern, mask or band`, () => {
      const v = viewOf(cafeSheet, "en");
      const html = cardHtml(identity, v, 0, undefined, face);
      expect(html).not.toMatch(BANNED);
      expect(html).not.toMatch(BAND);
    });
  }
  it("the only svg is the lockup", () => {
    const html = cardHtml(identity, viewOf(cafeSheet, "en"), 0,
      undefined, "front");
    expect((html.match(/<svg/g) ?? []).length).toBe(1);
  });
  it("planted: a device crop in the face is caught", () => {
    const planted = cardHtml(identity, viewOf(cafeSheet, "en"), 0)
      .replace("<div ", `<div style="background-image:url(data:x)" `);
    expect(planted).toMatch(BANNED);
  });
});
