import { describe, expect, it } from "vitest";
import { scriptBeforeRule } from "../live/baseline";

describe("the live run's baseline script", () => {
  it("is the script from before the address-bar rule, not HEAD", () => {
    const old = scriptBeforeRule();
    expect(old).toContain("addEventListener(\"resize\", size)");
    expect(old).not.toContain("(hover: none)");
  });
});
