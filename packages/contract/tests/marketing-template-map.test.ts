import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "../src";
import {
  MARKETING_SECTION_MAPS,
  marketingSchemaFor,
} from "../src/marketing-registry";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const FRAME = ["Open items", "Hand-off"];

/** `## ` headings of the fenced block, or of the file with no fence. */
export function templateHeadings(text: string): string[] {
  const fence = /^```[^\n]*\n([\s\S]*?)^```/m.exec(text);
  const scope = fence ? (fence[1] as string) : text;
  return [...scope.matchAll(/^## (.+?)\s*$/gm)]
    .map((m) => m[1] as string)
    .filter((h) => !FRAME.includes(h) && !h.startsWith("Header"));
}

const registered = MARKETING_ARTIFACTS.filter((a) =>
  marketingSchemaFor(a.id));

describe("template headings and section maps", () => {
  it("has a section map for every registered artifact", () => {
    for (const a of registered) {
      expect(MARKETING_SECTION_MAPS[a.id], a.id).toBeDefined();
    }
  });
  it.each(registered.map((a) => [a.id, a.producer] as const))(
    "%s: every template heading is mapped to a body key",
    (id, producer) => {
      const path = join(ROOT, "skills", producer, "templates", `${id}.md`);
      const headings = templateHeadings(readFileSync(path, "utf8"));
      expect(headings.length).toBeGreaterThan(0);
      const map = MARKETING_SECTION_MAPS[id] as Record<string, string>;
      for (const h of headings) expect(map[h], `${id}: ${h}`).toBeDefined();
      for (const key of Object.keys(map)) {
        expect(headings, `${id}: stale map key ${key}`).toContain(key);
      }
      const schema = marketingSchemaFor(id) as any;
      const bodyKeys = Object.keys(schema.shape.body.shape);
      for (const k of Object.values(map)) expect(bodyKeys).toContain(k);
    },
  );
});
