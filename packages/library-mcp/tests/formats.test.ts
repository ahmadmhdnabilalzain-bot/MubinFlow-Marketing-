import { describe, expect, it } from "vitest";
import * as shaders from "@payroll/marketing-site-shaders";
import { marketingExportAs, marketingOfferedFormats } from "../src";

describe("export formats follow the shader package", () => {
  it("offers a format only when the package returns its code", () => {
    const offered = marketingOfferedFormats();
    expect(offered).toContain("html");
    for (const f of ["html", "react", "svelte"] as const) {
      const r = shaders.marketingExportEffect("tilt",
        ["#101820", "#2d6bff"], { format: f, atlas: "a.jpg" });
      const real = r.format === f && (f === "html" ? r.html : r.code)
        .length > 0;
      expect(offered.includes(f), f).toBe(real);
    }
  });
  it("returns each format's own text for the same brand colours", () => {
    const col = ["#101820", "#2d6bff", "#ffee2d"];
    const html = marketingExportAs("html", "tilt", col)!;
    const react = marketingExportAs("react", "tilt", col)!;
    const svelte = marketingExportAs("svelte", "tilt", col)!;
    expect(html).toContain("<script>");
    expect(react).toMatch(/import .*react/i);
    expect(svelte).toContain("<script");
    expect(new Set([html, react, svelte]).size).toBe(3);
  });
  it("passes the tuning settings through to the export", () => {
    const col = ["#101820", "#2d6bff"];
    const a = marketingExportAs("html", "tunnel", col, { scrollRate: 2 })!;
    const b = marketingExportAs("html", "tunnel", col, { scrollRate: 3 })!;
    expect(a).toContain("scrollRate:2,");
    expect(b).toContain("scrollRate:3,");
  });
  it("lists the tuning settings with ranges on inspect", async () => {
    const m = await import("../src");
    const r = m.marketingInspect(m.marketingBuildCatalogue(),
      "effect/tunnel");
    if (!r.ok) throw new Error(r.error.message);
    const by = Object.fromEntries((r.controls as { name: string;
      min?: number; max?: number; step?: number }[]).map(
      (c) => [c.name, c]));
    expect(by.scrollRate).toMatchObject({ min: 0, max: 4, step: 0.1 });
    expect(by.maxDpr).toMatchObject({ min: 1, max: 3, step: 0.25 });
  });
  it("exports with the settings applied and refuses out of range",
    async () => {
      const m = await import("../src");
      const cat = m.marketingBuildCatalogue();
      const col = ["#101820", "#2d6bff"];
      const r = m.marketingExport(cat, { id: "effect/tunnel",
        colours: col, atlas: "a.jpg", scrollRate: 2.5, maxDpr: 2 });
      if (!r.ok) throw new Error(r.error.message);
      expect(r.text).toContain("scrollRate:2.5,");
      expect(r.text).toContain("maxDpr:2,");
      const { Client } = await import(
        "@modelcontextprotocol/sdk/client/index.js");
      const { InMemoryTransport } = await import(
        "@modelcontextprotocol/sdk/inMemory.js");
      const [a, b] = InMemoryTransport.createLinkedPair();
      await m.marketingCreateServer(cat).connect(b);
      const c = new Client({ name: "t", version: "0" });
      await c.connect(a);
      const bad = await c.callTool({ name: "marketing_export_effect",
        arguments: { id: "effect/tunnel", colours: col, scrollRate: 9 } })
        .catch(() => ({ isError: true }));
      expect(bad.isError).toBe(true);
    });
});
