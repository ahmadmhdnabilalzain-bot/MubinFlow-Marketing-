import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS,
  MARKETING_REGISTRY,
  MARKETING_SCHEMA_PENDING,
  MARKETING_STAGE_FILE,
  MARKETING_STAGE_MAPS,
  marketingSchemaFor,
} from "../src";

const catalogue = MARKETING_ARTIFACTS.map((a) => a.id as string);
const registered = Object.keys(MARKETING_REGISTRY);

describe("registry", () => {
  it("registers only catalogue ids (keys of the merged map)", () => {
    for (const id of registered) expect(catalogue).toContain(id);
  });
  it("registered plus pending equals the catalogue, with no overlap", () => {
    const pending = MARKETING_SCHEMA_PENDING as readonly string[];
    expect([...registered, ...pending].sort()).toEqual([...catalogue].sort());
    expect(registered.filter((id) => pending.includes(id))).toEqual([]);
  });
  it("returns the registered schema, undefined for anything else", () => {
    for (const id of registered) {
      const entry = (MARKETING_REGISTRY as Record<string, any>)[id];
      expect(marketingSchemaFor(id), id).toBe(entry.schema);
    }
    for (const id of MARKETING_SCHEMA_PENDING) {
      expect(marketingSchemaFor(id), id).toBeUndefined();
    }
    expect(marketingSchemaFor("not-an-artifact")).toBeUndefined();
    expect(marketingSchemaFor("constructor")).toBeUndefined();
    expect(marketingSchemaFor("")).toBeUndefined();
  });
  it("every entry has a schema, a sections map and a header list", () => {
    for (const [id, e] of Object.entries(MARKETING_REGISTRY)) {
      const entry = e as any;
      expect(typeof entry.schema.safeParse, id).toBe("function");
      expect(typeof entry.sections, id).toBe("object");
      expect(Array.isArray(entry.header), id).toBe(true);
    }
  });
});

describe("stage files", () => {
  it("holds no id in two stage files", () => {
    const all = Object.values(MARKETING_STAGE_MAPS)
      .flatMap((m) => Object.keys(m));
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBe(registered.length);
  });
  it("a stage file registers only the ids that belong to it", () => {
    for (const [file, map] of Object.entries(MARKETING_STAGE_MAPS)) {
      for (const id of Object.keys(map)) {
        const home = (MARKETING_STAGE_FILE as Record<string, string>)[id];
        expect(home, `${id} is in ${file}`).toBe(file);
      }
    }
  });
  it("the generated map names only the seven files", () => {
    const files = new Set(Object.keys(MARKETING_STAGE_MAPS));
    expect([...files].sort()).toEqual(["convert", "onboarding",
      "planning", "production", "reach", "results", "strategy"]);
    for (const id of catalogue) {
      expect(files.has((MARKETING_STAGE_FILE as Record<string, string>)[id]
        ?? "")).toBe(true);
    }
  });
});
