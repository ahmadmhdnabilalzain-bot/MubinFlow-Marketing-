import { describe, expect, it } from "vitest";
import * as shaders from "@payroll/marketing-site-shaders";
import { marketingOfferedFormats } from "../src";

describe("export formats follow the shader package", () => {
  it("offers a format only when the package returns it", () => {
    const raw = shaders.marketingExportEffect("grain",
      ["#101820", "#2d6bff"]) as unknown as Record<string, unknown>;
    const named = shaders as unknown as Record<string, unknown>;
    const offered = marketingOfferedFormats();
    expect(offered).toContain("html");
    for (const [f, fn] of [["react", "marketingExportEffectReact"],
      ["svelte", "marketingExportEffectSvelte"]] as const) {
      const real = typeof raw[f] === "string"
        || typeof named[fn] === "function";
      expect(offered.includes(f)).toBe(real);
    }
  });
});
