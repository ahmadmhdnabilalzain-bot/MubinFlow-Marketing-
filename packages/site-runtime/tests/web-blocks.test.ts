import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as rt from "../src/index";
import {
  checkDescriptor, checkSchema, defaultsOf, validateValue,
  type JsonSchema,
} from "../src/web-blocks";
import { WEB_B_BLOCKS } from "../src/web-b/catalogue";

const REGISTRY = "../../../tools/lib/web-runtime/registry.mjs";
const adapters = (await import(path.resolve(import.meta.dirname, REGISTRY)))
  .ADAPTERS as Record<string, [string, string]>;

const folders = readdirSync(new URL("../src/web-b", import.meta.url),
  { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

describe("the web-b descriptors", () => {
  it("every descriptor is whole and its defaults fit its schema", () => {
    for (const d of WEB_B_BLOCKS) expect(checkDescriptor(d), d.id).toEqual([]);
  });
  it("ids are unique and sorted", () => {
    const ids = WEB_B_BLOCKS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...ids].sort());
  });
  it("every web-b folder has a block and is exported from the index", () => {
    expect(folders.length).toBeGreaterThanOrEqual(17);
    for (const f of folders) {
      const key = "webB" + f[0]!.toUpperCase() + f.slice(1);
      expect(Object.keys(rt), f).toContain(key);
      const ns = (rt as unknown as Record<string, Record<string, unknown>>)
        [key]!;
      const mounts = WEB_B_BLOCKS.filter((d) =>
        typeof ns[d.mount] === "function");
      expect(mounts.length, f).toBeGreaterThan(0);
    }
  });
  it("every mount is an exported function and budgets are numbers", () => {
    const all = Object.values(rt).filter((v) => v && typeof v === "object");
    for (const d of WEB_B_BLOCKS) {
      // A block of the page runtime is mounted by its adapter there.
      const ok = d.package === "tools/web-runtime"
        ? adapters[d.id]?.[1] === d.mount
        : all.some((ns) =>
          typeof (ns as Record<string, unknown>)[d.mount] === "function");
      expect(ok, d.id).toBe(true);
      expect(typeof d.budget.gzipBytes).toBe("number");
    }
  });
  it("the adapter of a page runtime block is really exported", async () => {
    for (const d of WEB_B_BLOCKS) {
      if (d.package !== "tools/web-runtime") continue;
      const file = path.resolve(import.meta.dirname, REGISTRY, "..",
        adapters[d.id]![0]);
      // by path: the typecheck of this package does not reach into tools/
      const ns = await import(file) as Record<string, unknown>;
      expect(typeof ns[d.mount], d.id).toBe("function");
    }
  });
  it("the package lists the same blocks as WEB_BLOCKS", () => {
    expect(rt.WEB_BLOCKS).toBe(rt.WEB_B_BLOCKS);
  });
});

describe("the schema checks", () => {
  const s: JsonSchema = { type: "object", properties: {
    n: { type: "number", default: 5, minimum: 0, maximum: 10 },
    k: { type: "string", default: "a", enum: ["a", "b"] },
  } };
  it("accepts a schema that compiles and its defaults", () => {
    expect(checkSchema(s)).toEqual([]);
    expect(validateValue(s, defaultsOf(s))).toEqual([]);
  });
  it("refuses an unknown keyword, a bad type and a bad pattern", () => {
    expect(checkSchema({ type: "object", oneOf: [] } as never).length)
      .toBeGreaterThan(0);
    expect(checkSchema({ type: "thing" } as never).length).toBeGreaterThan(0);
    expect(checkSchema({ type: "string", pattern: "(" }).length)
      .toBeGreaterThan(0);
  });
  it("refuses a default that does not fit", () => {
    const bad: JsonSchema = { type: "object", properties: {
      n: { type: "number", default: 50, minimum: 0, maximum: 10 } } };
    expect(validateValue(bad, defaultsOf(bad)).length).toBeGreaterThan(0);
  });
  it("refuses a descriptor with a missing default", () => {
    const d = { ...WEB_B_BLOCKS[0]!, props: { type: "object" as const,
      properties: { x: { type: "number" as const } } } };
    expect(checkDescriptor(d).some((m) => m.includes("no default"))).toBe(true);
  });
});

describe("the ktx2-model note (FIX-FOLLOWUPS-7, lead ruling)", () => {
  it("says KTX2 textures fall back to the plain copy", () => {
    const b = WEB_B_BLOCKS.find((x) => x.id === "ktx2-model")!;
    expect(b.what).toMatch(/KTX2 textures fall back to the plain copy/);
    expect(b.what).toMatch(/Meshopt/);
  });
});
