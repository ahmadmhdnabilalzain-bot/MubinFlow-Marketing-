// LEDGER 4me: a group of org/client-arabic/ is listed as gated only
// while its filed record passes for the text as it is now.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingClientArabicGroups, marketingClientArabicLines,
} from "../../contract/src/marketing-client-arabic";
import { marketingArabicRecordProblems } from "../src/record";

const DIR = join(__dirname, "../../../org/client-arabic");
const gated: string[] = JSON.parse(readFileSync(join(DIR,
  "gated.json"), "utf8")).gated;
const recordOf = (g: string) => join(DIR, "records", `client_${g}.json`);

describe("the client Arabic groups and their records", () => {
  it("lists only groups of the store", () => {
    for (const g of gated) {
      expect(marketingClientArabicGroups()).toContain(g);
    }
  });
  it.each(gated)("%s: its record passes for the text now", (g) => {
    expect(existsSync(recordOf(g)), `no record for ${g}`).toBe(true);
    const rec = JSON.parse(readFileSync(recordOf(g), "utf8"));
    expect(marketingArabicRecordProblems(rec,
      marketingClientArabicLines(g))).toEqual([]);
  });
  it("holds no record of a group that is not in the store", () => {
    const dir = join(DIR, "records");
    const names = existsSync(dir) ? readdirSync(dir) : [];
    for (const n of names) {
      expect(marketingClientArabicGroups()).toContain(
        n.replace(/^client_/, "").replace(/\.json$/, ""));
    }
  });
});
