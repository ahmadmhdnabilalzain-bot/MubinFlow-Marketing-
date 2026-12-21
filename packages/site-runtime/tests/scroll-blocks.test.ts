import { describe, expect, it } from "vitest";
import * as scroll from "../src/scroll";
import { SCROLL_BLOCKS } from "../src/scroll/catalogue";
import { checkDescriptor, defaultsOf, validateValue }
  from "../src/web-blocks";

describe("the scroll block descriptors", () => {
  it("lists the four blocks, whole, sorted by id", () => {
    const ids = SCROLL_BLOCKS.map((d) => d.id);
    expect(ids).toEqual(["clip-reveal", "marquee", "scroll-hscroll",
      "scroll-pin"]);
    for (const d of SCROLL_BLOCKS) expect(checkDescriptor(d), d.id)
      .toEqual([]);
  });
  it("each mount is a function of the scroll package", () => {
    const ns = scroll as unknown as Record<string, unknown>;
    for (const d of SCROLL_BLOCKS) {
      expect(typeof ns[d.mount], d.id).toBe("function");
    }
  });
  it("defaults fit; a stray prop and a wild value are refused", () => {
    for (const d of SCROLL_BLOCKS) {
      expect(validateValue(d.props, defaultsOf(d.props)), d.id).toEqual([]);
      expect(validateValue(d.props, { nope: 1 }), d.id).not.toEqual([]);
    }
    const marquee = SCROLL_BLOCKS.find((d) => d.id === "marquee")!;
    expect(validateValue(marquee.props, { speed: 900 })).not.toEqual([]);
  });
});
