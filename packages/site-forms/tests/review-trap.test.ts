// Review: the hidden trap field must not make a right-to-left page
// scroll sideways. A box pushed to left:-10000px sits far to the right
// of the scroll origin in an RTL page; it must be hidden in place.
import { describe, expect, it } from "vitest";
import { FormSpec, renderBlock } from "../src";
import { spec } from "./kit";

const s = FormSpec.parse(spec());

describe("trap field hiding (review)", () => {
  it("never uses a physical offset, in either language", () => {
    for (const lang of ["en", "ar"] as const) {
      const h = renderBlock(s, lang);
      const style = /class="mf-trap"[^>]*style="([^"]*)"/.exec(h)![1]!;
      expect(style).not.toMatch(/\bleft\s*:|\bright\s*:|-\d{3,}px/);
      expect(style).toContain("inset-inline-start");
      expect(style).toContain("clip-path");
      expect(style).toContain("position:absolute");
    }
  });
});
