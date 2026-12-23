// A shader the GPU will not build leaves the gradient; a look's export
// wears the chosen colours behind it; a look renderer can be let go.
import { describe, expect, it } from "vitest";
import looksJson from "../src/looks/looks.json";
import { marketingLookExport } from "../src/looks/export";
import { marketingLookRenderer } from "../src/looks/render";
import { marketingLookDefaults, marketingLookSchema }
  from "../src/looks/schema";
import { marketingTechniqueById } from "../src/looks/techniques";
import type { MarketingLookRow } from "../src/looks/types";
import { marketingMountShader } from "../src/runtime";

const row = (looksJson as MarketingLookRow[])[0]!;
const tech = marketingTechniqueById(row.tech);
const schema = marketingLookSchema(row, tech);

function fakeGl(compiles: boolean, calls: string[] = []) {
  return new Proxy({} as Record<string, unknown>, {
    get: (_t, k: string) => (...a: unknown[]) => {
      calls.push(k);
      if (k === "getShaderParameter") return compiles;
      if (k === "getProgramParameter") return true;
      if (k === "getAttachedShaders") return [{}, {}];
      return a.length >= 0 ? {} : null;
    } }) as never as WebGL2RenderingContext;
}

describe("mounting with a GPU that will not build", () => {
  it("shows the gradient and says why", () => {
    const style: Record<string, string> = {};
    const canvas = { style, getContext: () => fakeGl(false) };
    const m = marketingMountShader(canvas as never, "caustic-lagoon",
      { hints: { hardwareConcurrency: 8 } });
    expect(m.mode).toBe("gradient");
    expect(m.reason).toBe("shader-failed");
    expect(style["background"]).toContain("gradient");
  });
});

describe("a look", () => {
  it("exports a fallback in the chosen colours", () => {
    const v = { ...marketingLookDefaults(schema), colour0: "#123456" };
    for (const f of ["html", "react", "svelte"] as const)
      expect(marketingLookExport(row, v, f).code)
        .toMatch(/linear-gradient\(160deg, #123456/);
  });
  it("frees its program, shaders and buffer", () => {
    const calls: string[] = [];
    marketingLookRenderer(fakeGl(true, calls), row, tech, schema).dispose();
    for (const k of ["deleteShader", "deleteBuffer", "deleteProgram"])
      expect(calls, k).toContain(k);
  });
});

describe("an exported look", () => {
  it("lets its WebGL context go when unmounted", () => {
    for (const f of ["html", "react", "svelte"] as const)
      expect(marketingLookExport(row, marketingLookDefaults(schema), f)
        .code).toContain("WEBGL_lose_context\")?.loseContext()");
  });
});
