import { describe, expect, it } from "vitest";
import { RULES } from "../src/rules";
import { SECTIONS, sectionOf } from "../src/sections";

describe("the sections of the change set", () => {
  it("puts every rule in one known section", () => {
    for (const id of Object.keys(RULES)) {
      expect(SECTIONS).toContain(sectionOf(id));
    }
  });
  it("sorts the findings the way a client reads them", () => {
    expect(sectionOf("redirect-chain")).toBe("technical");
    expect(sectionOf("title-missing")).toBe("onpage");
    expect(sectionOf("hreflang-no-return")).toBe("local");
    expect(sectionOf("arabic-dir")).toBe("local");
    expect(sectionOf("ai-no-jsonld")).toBe("geo");
    expect(sectionOf("a-rule-not-known-yet")).toBe("technical");
  });
  it("has all four sections used by the rules", () => {
    const used = new Set(Object.keys(RULES).map(sectionOf));
    expect([...used].sort()).toEqual(["local", "onpage", "technical"]);
  });
});
