// LEDGER 4me: a group of org/client-arabic/ is listed as gated only
// while its filed record passes for the text as it is now.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingClientArabicGroups, marketingClientArabicLines,
  marketingClientLine,
} from "../../contract/src/marketing-client-arabic";
import { marketingArabicRecordProblems } from "../src/record";

const DIR = join(__dirname, "../../../org/client-arabic");
const gated: string[] = JSON.parse(readFileSync(join(DIR,
  "gated.json"), "utf8")).gated;
const recordOf = (g: string) => join(DIR, "records", `client_${g}.json`);
const toolsOf = (g: string) => join(DIR, "records",
  `client_${g}.tools.json`);
const problems = (f: string, g: string) => marketingArabicRecordProblems(
  JSON.parse(readFileSync(f, "utf8")), marketingClientArabicLines(g));

describe("the client Arabic groups and their records", () => {
  it("lists only groups of the store", () => {
    for (const g of gated) {
      expect(marketingClientArabicGroups()).toContain(g);
    }
  });
  it.each(gated)("%s: both tiers pass for the text now", (g) => {
    expect(existsSync(recordOf(g)), `no seat record for ${g}`).toBe(true);
    expect(existsSync(toolsOf(g)), `no tools record for ${g}`).toBe(true);
    expect(problems(recordOf(g), g)).toEqual([]);
    expect(problems(toolsOf(g), g)).toEqual([]);
  });
  it("holds no record of a group that is not in the store", () => {
    const dir = join(DIR, "records");
    const names = existsSync(dir) ? readdirSync(dir) : [];
    for (const n of names) {
      expect(marketingClientArabicGroups()).toContain(
        n.replace(/^client_/, "").replace(/(\.tools)?\.json$/, ""));
    }
  });
  it("shows a gated group's Arabic, never the English in its place", () => {
    for (const g of gated) {
      for (const l of marketingClientArabicLines(g)) {
        const line = marketingClientLine(l.id.replace(/^client\./, ""));
        // a brand name the same in both languages cannot fall back
        if (l.ar !== l.en) {
          expect(line.ar, `${l.id} is shown in English`).not.toBe(line.en);
        }
        expect(line.ar, l.id).toBe(l.ar.replace(/\{(\w+)\}/g, "{$1}"));
      }
    }
  });
  it("shows the English where a group is not gated", () => {
    for (const g of marketingClientArabicGroups()) {
      if (gated.includes(g)) continue;
      for (const l of marketingClientArabicLines(g)) {
        const line = marketingClientLine(l.id.replace(/^client\./, ""));
        expect(line.ar, l.id).toBe(line.en);
      }
    }
  });
  it("lists exactly the groups whose two records pass (written by the gate)",
    () => {
      const passing = marketingClientArabicGroups().filter((g) =>
        [recordOf(g), toolsOf(g)].every((f) => existsSync(f)
          && problems(f, g).length === 0)).sort();
      expect([...gated].sort()).toEqual(passing);
    });
});
