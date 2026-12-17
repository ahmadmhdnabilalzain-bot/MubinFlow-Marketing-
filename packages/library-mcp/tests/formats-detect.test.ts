// The shader package is replaced by one that returns a react field and
// a svelte function, as the other unit will: both must be picked up.
import { describe, expect, it, vi } from "vitest";

vi.mock("@payroll/marketing-site-shaders", async (orig) => {
  const real = await orig<typeof import(
    "@payroll/marketing-site-shaders")>();
  return { ...real,
    marketingExportEffect: (...a: Parameters<
      typeof real.marketingExportEffect>) => ({
      ...real.marketingExportEffect(...a), react: "REACT-CODE" }),
    marketingExportEffectSvelte: () => ({ code: "SVELTE-CODE" }) };
});

describe("feature detection", () => {
  it("offers and returns react and svelte once they exist", async () => {
    const m = await import("../src");
    expect(m.marketingOfferedFormats()).toEqual(["html", "react",
      "svelte"]);
    const cat = m.marketingBuildCatalogue();
    const col = ["#101820", "#2d6bff"];
    for (const [format, text] of [["react", "REACT-CODE"],
      ["svelte", "SVELTE-CODE"]] as const) {
      const r = m.marketingExport(cat, { id: "effect/orb",
        colours: col, format });
      expect(r).toMatchObject({ ok: true, format, text });
    }
  });
});
