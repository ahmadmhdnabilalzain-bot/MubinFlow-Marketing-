// A package that answers a format with another one: the format must
// disappear from what the tools offer, and an export of it is refused.
import { describe, expect, it, vi } from "vitest";
// loaded once with the file (the mock below is hoisted above it): the
// library's first load is slow and is not what the test times
import * as m from "../src";

vi.mock("@payroll/marketing-site-shaders", async (orig) => {
  const real = await orig<typeof import(
    "@payroll/marketing-site-shaders")>();
  return { ...real, marketingExportEffect: (
    ...a: Parameters<typeof real.marketingExportEffect>) => {
    const r = real.marketingExportEffect(...a);
    return a[2]?.format === "svelte" ? { ...r, format: "html" as const,
      code: "<p>not svelte</p>" } : r;
  } };
});

describe("feature detection", () => {
  it("drops a format the package answers with another", () => {
    expect(m.marketingOfferedFormats()).toEqual(["html", "react"]);
    const cat = m.marketingBuildCatalogue();
    const col = ["#101820", "#2d6bff"];
    const bad = m.marketingExport(cat, { id: "effect/tilt", colours: col,
      format: "svelte", atlas: "a.jpg" });
    expect(bad).toMatchObject({ ok: false, error: {
      code: "format_unavailable" } });
    const ok = m.marketingExport(cat, { id: "effect/tilt", colours: col,
      format: "react", atlas: "a.jpg" });
    expect(ok).toMatchObject({ ok: true, format: "react" });
  });
});
