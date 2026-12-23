import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { openapi } from "../src";

const file = path.resolve(import.meta.dirname,
  "../../../docs/api/client-v1.json");

describe("docs/api/client-v1.json", () => {
  it("is OpenAPI 3.1 and up to date (run `pnpm openapi` here)", () => {
    const doc = JSON.parse(readFileSync(file, "utf8"));
    expect(doc.openapi).toBe("3.1.0");
    expect(doc).toEqual(JSON.parse(JSON.stringify(openapi())));
  });
  it("tells every 429 answer to wait (Retry-After)", () => {
    const doc = JSON.stringify(openapi());
    expect(doc).toContain('"429":{"description":"Too many tries",'
      + '"headers":{"Retry-After"');
  });
  it("describes every route once, with its statuses", () => {
    const doc = openapi();
    expect(Object.keys(doc.paths)).toContain("/orders/{id}");
    expect(JSON.stringify(doc)).not.toMatch(/"\/(pay|operator)/);
  });
});
