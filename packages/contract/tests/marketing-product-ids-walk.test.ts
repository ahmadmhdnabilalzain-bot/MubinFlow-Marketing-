import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as contract from "../src/index";
import { MarketingId, marketingIsId } from "../src/marketing-id";
import { marketingFlagId } from "../src/marketing-product-flag";
import { product } from "./marketing-product-fixture";

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(HERE, "fixtures", "marketing-product");
const SRC = join(HERE, "..", "src");
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

type Schema = { safeParse(v: unknown): { success: boolean } };
const SCHEMAS = Object.entries(contract).filter(([k, v]) =>
  k.startsWith("Marketing") && typeof (v as Schema)?.safeParse === "function",
) as [string, Schema][];

/** Every path to a lower-case UUID in a value. */
function uuidPaths(v: unknown, at: (string | number)[] = []):
(string | number)[][] {
  if (typeof v === "string") return UUID.test(v) ? [at] : [];
  if (Array.isArray(v)) return v.flatMap((x, i) => uuidPaths(x, [...at, i]));
  if (v && typeof v === "object") {
    return Object.entries(v).flatMap(([k, x]) => uuidPaths(x, [...at, k]));
  }
  return [];
}
/** The fixture with the id at `path` ending in an upper-case letter. */
function upperAt(v: any, path: (string | number)[]) {
  const copy = structuredClone(v);
  let node = copy;
  for (const k of path.slice(0, -1)) node = node[k];
  const last = path[path.length - 1] as string | number;
  // The fixture ids are all digits: end this one in a hex letter first.
  node[last] = `${String(node[last]).slice(0, -1)}A`;
  return copy;
}
const names = readdirSync(FIXTURES).map((f) => f.replace(/\.json$/, ""));

describe("an id in a marketing record is a lower-case UUID", () => {
  it("is refused when upper or mixed case, accepted in lower case", () => {
    const id = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
    expect(MarketingId.safeParse(id).success).toBe(true);
    expect(MarketingId.safeParse(id.toUpperCase()).success).toBe(false);
    expect(MarketingId.safeParse("0A1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d")
      .success).toBe(false);
    expect(marketingIsId(id)).toBe(true);
    expect(marketingIsId(id.toUpperCase())).toBe(false);
    expect(marketingIsId(7)).toBe(false);
  });
  it("is used by every marketing source file, not the primitive Id", () => {
    for (const f of readdirSync(SRC).filter((x) => /^marketing-.*\.ts$/
      .test(x) && x !== "marketing-id.ts")) {
      const text = readFileSync(join(SRC, f), "utf8");
      const m = /import \{([^}]*)\} from "\.\/primitives"/.exec(text);
      const names = (m?.[1] ?? "").split(",").map((n) => n.trim());
      expect(names, f).not.toContain("Id");
      expect(text, f).not.toMatch(/z\.uuid\(/);
    }
  });
  it.each(names)("refuses each id of the %s fixture in upper case", (name) => {
    const good = product(name);
    const paths = uuidPaths(good);
    const accepting = SCHEMAS.filter(([, s]) => s.safeParse(good).success);
    expect(accepting.length, `a schema accepts ${name}`).toBeGreaterThan(0);
    for (const p of paths) {
      const bad = upperAt(good, p);
      const lower = structuredClone(bad);
      expect(String(JSON.stringify(bad))).toContain("A");
      expect(lower).toBeDefined();
      for (const [schemaName, s] of accepting) {
        expect(s.safeParse(bad).success,
          `${schemaName} accepted ${name} with ${p.join(".")} in upper case`)
          .toBe(false);
      }
    }
  });
  it("finds ids in a good share of the fixtures", () => {
    const withIds = names.filter((n) => uuidPaths(product(n)).length > 0);
    expect(withIds.length).toBeGreaterThan(30);
  });
});

describe("a reference that may be an id or a marker built from ids", () => {
  const item = (refersTo: string[]) =>
    ({ ...product("inbox-item"), refersTo });
  const ID = "0a0b0c0d-0000-4000-8000-00000000000a";
  it("accepts a lower-case id, and a marker with one inside", () => {
    expect(contract.MarketingInboxItem.safeParse(item([ID])).success)
      .toBe(true);
    expect(contract.MarketingInboxItem.safeParse(item([`charged:${ID}`]))
      .success).toBe(true);
    expect(contract.MarketingInboxItem.safeParse(item(["renewal-2026-12"]))
      .success).toBe(true);
  });
  it("refuses an upper-case id, alone or inside a marker", () => {
    for (const ref of [ID.toUpperCase(), `charged:${ID.toUpperCase()}`,
      `x:${ID.replace("a0b", "A0b")}:y`]) {
      expect(contract.MarketingInboxItem.safeParse(item([ref])).success)
        .toBe(false);
    }
  });
});

describe("derived ids", () => {
  const subject = { type: "action",
    id: "0a0b0c0d-0000-4000-8000-00000000000a" };
  it("derives a flag id from lower-case input", () => {
    expect(marketingFlagId("sample-cafe", subject, "spend-above-a-limit"))
      .toMatch(/^[0-9a-f]{64}$/);
  });
  it("refuses an upper-case or mixed-case subject id", () => {
    for (const id of [subject.id.replace("a", "A"),
      "ABCDEF00-0000-4000-8000-000000000010", subject.id.toUpperCase()]) {
      expect(() => marketingFlagId("sample-cafe", { ...subject, id },
        "spend-above-a-limit")).toThrow();
    }
  });
  it("refuses a subject id that is not a UUID", () => {
    expect(() => marketingFlagId("sample-cafe", { ...subject, id: "x" },
      "spend-above-a-limit")).toThrow();
  });
});
