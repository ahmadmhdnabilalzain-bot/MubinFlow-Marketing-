import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_REGISTRY } from "../src";
import { joinParts } from "./marketing-fixture";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "fixtures",
  "marketing");
const KEYS = ["example", "fixture", "path", "why"];

describe("fixture patch records", () => {
  const ids = Object.keys(MARKETING_REGISTRY)
    .filter((id) => existsSync(join(DIR, `${id}.patches.json`)));
  it("exist for the pilots, where the examples needed a patch", () => {
    expect(ids.length).toBeGreaterThan(0);
  });
  it.each(ids)("%s: a list of {path, example, fixture, why}", (id) => {
    const list = joinParts(JSON.parse(readFileSync(
      join(DIR, `${id}.patches.json`), "utf8"))) as any[];
    expect(Array.isArray(list)).toBe(true);
    for (const p of list) {
      expect(Object.keys(p).sort(), JSON.stringify(p)).toEqual(KEYS);
      expect(typeof p.path).toBe("string");
      expect(p.path.length).toBeGreaterThan(0);
      expect(typeof p.why).toBe("string");
      expect(p.why.length).toBeGreaterThan(0);
    }
  });
});
