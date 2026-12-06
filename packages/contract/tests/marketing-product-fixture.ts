import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { joinParts, withPath } from "./marketing-fixture";

const DIR = join(dirname(fileURLToPath(import.meta.url)),
  "fixtures", "marketing-product");

function expand(v: unknown): unknown {
  if (typeof v === "string") {
    const m = /^\$sha:([0-9a-f])$/.exec(v);
    return m ? (m[1] as string).repeat(64) : v;
  }
  if (Array.isArray(v)) return v.map(expand);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, expand(x)]));
  }
  return v;
}

/** Reads a product fixture; `$sha:a` stands for 64 characters. */
export function product(name: string): Record<string, any> {
  const raw = readFileSync(join(DIR, `${name}.json`), "utf8");
  return expand(joinParts(JSON.parse(raw))) as Record<string, any>;
}

type Schema = { safeParse(v: unknown): { success: boolean; error?: any } };

/** The path of the first issue ("" is the root), or null if it parses. */
export function issuePath(schema: Schema, value: unknown): string | null {
  const r = schema.safeParse(value);
  if (r.success) return null;
  return (r.error.issues[0].path as unknown[]).join(".");
}

/** A broken variant: label, path to set, value, path of first issue. */
export type Broken = [string, string, unknown, string?];

/** Accepts the fixture, and rejects each variant at its path. */
export function checkRecord(name: string, schema: Schema,
  broken: Broken[], good = product(name)) {
  it("accepts its fixture", () => {
    const r = schema.safeParse(good);
    expect(r.success ? [] : r.error?.issues).toEqual([]);
  });
  it.each(broken)("rejects %s", (_label, path, value, at) => {
    expect(issuePath(schema, withPath(good, path, value)))
      .toBe(at ?? path);
  });
}
