// A gate record is what was judged and is never edited (4me): the hash
// it holds is still the hash of the lines it holds. A trimmed or
// reworded record fails here.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingArabicTextHash } from "../src/index";

const DIR = new URL("../../../org/client-arabic/records/",
  import.meta.url);
type Lines = Parameters<typeof marketingArabicTextHash>[0];
const join = (v: string | string[] | undefined) =>
  v === undefined ? undefined : [v].flat().join("");

function recordOf(name: string) {
  const raw = JSON.parse(fs.readFileSync(new URL(name, DIR), "utf8"));
  const r = raw.body ?? raw;
  const lines = (r.lines as Record<string, string | string[]>[])
    .map((l) => ({ id: join(l["id"])!, ar: join(l["ar"])!,
      ...(l["en"] === undefined ? {} : { en: join(l["en"]) }) }));
  return { hash: join(r.textHash), lines: lines as Lines };
}

describe("the filed records of the client Arabic", () => {
  const names = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
  it("are there to check", () => {
    expect(names.length).toBeGreaterThan(100);
  });
  it("each still holds the text its hash is of", () => {
    expect(names.filter((n) => {
      const r = recordOf(n);
      return r.hash !== marketingArabicTextHash(r.lines);
    })).toEqual([]);
  });
});
