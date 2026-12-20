// The profile page after the owner's ban list (LEDGER 4sd, 4sf, 4sh):
// type, space and hairlines; the client's picture edge to edge; no
// filled box, rounded panel, accent bar, ornament or pattern.
import { describe, expect, it } from "vitest";
import { identity, rawSheet } from "./fixtures";
import { parseSheet } from "../src/types";
import { viewOf } from "../src/gate";
import { pageHtml } from "../src/takumi-profile";

const sheet = parseSheet(rawSheet);
const stats = () => ({ lines: 0, bars: 0, short: 0 });
const PIC = "data:image/jpeg;base64,/9j/4AAQ";

describe("profile page", () => {
  for (const lang of ["en", "ar"] as const) {
    const html = (look = {}) => pageHtml(identity, viewOf(sheet, lang),
      stats(), look);
    it(`${lang}: no rounded box, accent bar, pattern or gradient`, () => {
      const h = html({ hero: PIC, detail: PIC });
      expect(h).not.toMatch(/border-radius/);
      expect(h).not.toMatch(/gradient/);
      expect(h).not.toMatch(/background-image/);
      expect(h).not.toMatch(/border-top:[2-9]px/);
      expect(h).not.toMatch(/height:[2-9]px;background/);
      expect(h).not.toMatch(/background:rgba/);
    });
    it(`${lang}: only half-point hairlines divide`, () => {
      const rules = html().match(/border-(?:top|bottom):[^;"]*/g) ?? [];
      expect(rules.length).toBeGreaterThan(4);
      for (const r of rules) expect(r).toMatch(/0\.5px solid/);
    });
    it(`${lang}: the client's pictures lead and close the page`, () => {
      const h = html({ hero: PIC, detail: PIC });
      expect(h.match(/<img /g)?.length).toBe(2);
      expect(h.indexOf("<img ")).toBeLessThan(h.indexOf("<svg"));
      expect(h.lastIndexOf("<img ")).toBeGreaterThan(h.lastIndexOf("<svg"));
    });
    it(`${lang}: with no picture the page still carries the lockup`,
      () => {
        const h = html();
        expect(h).not.toContain("<img ");
        expect(h).toContain("<svg");
      });
  }
});
