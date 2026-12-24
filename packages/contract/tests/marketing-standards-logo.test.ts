// A bare logo is judged by the logo's own bar: no page or photograph
// floor checks, no picture-fit rule. A post keeps them.
import { describe, expect, it } from "vitest";
import { marketingStandardsBlock } from "../src/marketing-standards";

const guidelines = [{ id: "img-own-art", sentence: "Own photograph." },
  { id: "content-five-seconds", sentence: "Headline says it." },
  { id: "type-pair-job", sentence: "Two faces on the page." }];

describe("the standards of a logo", () => {
  it("carry no picture or page rule", () => {
    const text = marketingStandardsBlock({ kind: "logo", guidelines });
    expect(text).not.toMatch(/img-|content-|type-pair|Picture fit/);
    expect(text).toContain("Aspects");
  });
  it("planted, a post: the same rules are carried", () => {
    const text = marketingStandardsBlock({ kind: "post", guidelines });
    expect(text).toContain("img-own-art");
    expect(text).toContain("Picture fit");
  });
});
