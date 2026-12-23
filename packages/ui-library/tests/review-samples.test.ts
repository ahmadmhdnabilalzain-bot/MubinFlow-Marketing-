// The samples are placeholders: endorsements and performance figures
// read as examples, so a site built from them claims nothing.
import { describe, expect, it } from "vitest";
import { SAMPLE_AR, SAMPLE_EN } from "../src";

describe.each([["en", SAMPLE_EN, /example/i],
  ["ar", SAMPLE_AR, /مثال|توضيحي/]] as const)(
  "review-samples %s", (_, s, mark) => {
    it("marks every endorsement as an example", () => {
      for (const q of s.quotes) expect(q.role).toMatch(mark);
    });
    it("marks every figure as an example", () => {
      for (const x of [...s.stats, ...s.meters]) {
        expect(x.label).toMatch(mark);
      }
      for (const c of s.cases) expect(c.summary).toMatch(mark);
      for (const p of s.products) expect(p.name).toMatch(mark);
      expect(s.titles.logos).toMatch(mark);
    });
  });
