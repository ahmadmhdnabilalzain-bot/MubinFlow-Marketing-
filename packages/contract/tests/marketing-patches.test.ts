import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_REGISTRY } from "../src";
import { joinParts } from "./marketing-fixture";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "fixtures",
  "marketing");
const KEYS = ["example", "fixture", "path", "why"];

function has(root: any, path: string): boolean {
  let node = root;
  for (const k of path.split(".")) {
    if (node === null || typeof node !== "object" || !(k in node)) {
      return false;
    }
    node = node[k];
  }
  return true;
}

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
    const fixture = joinParts(JSON.parse(readFileSync(
      join(DIR, `${id}.json`), "utf8")));
    for (const p of list) {
      expect(Object.keys(p).sort(), JSON.stringify(p)).toEqual(KEYS);
      expect(typeof p.path).toBe("string");
      expect(typeof p.why).toBe("string");
      expect(p.why.length).toBeGreaterThan(5);
      if (p.fixture !== null) {
        expect(has(fixture, p.path), `${id}: ${p.path}`).toBe(true);
      }
    }
  });
});
