// Retiring rows leaves the judged rounds and every living row as they
// were, and the record says what left.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingArabicRecordProblems, marketingArabicRecordRetire,
} from "../src/index";

const filed = (n: string) => JSON.parse(fs.readFileSync(new URL(
  `../../../org/client-arabic/records/${n}`, import.meta.url), "utf8"));
const join = (v: string | string[]) => [v].flat().join("");
type Row = { id: string | string[]; ar: string | string[];
  en?: string | string[] };
const lines = (rows: Row[]) => rows.map((l) => ({ id: join(l.id),
  ar: join(l.ar), ...(l.en === undefined ? {} : { en: join(l.en) }) }));

describe.each(["client_order.json", "client_order.tools.json"])(
  "retiring a row of %s", (name) => {
    const before = filed(name);
    const gone = join(before.lines[0].id);
    const live = new Set<string>(before.lines.slice(1)
      .map((l: Row) => join(l.id)));
    const after = marketingArabicRecordRetire(before, live)!;

    it("still passes, with the rounds and living rows untouched", () => {
      expect(marketingArabicRecordProblems(after, lines(after.lines)))
        .toEqual([]);
      expect(after.lines).toEqual(before.lines.slice(1));
      expect(after.rounds).toEqual(before.rounds);
    });
    it("says what left and which text was judged", () => {
      expect(after.retired.rows).toHaveLength(
        (before.retired?.rows.length ?? 0) + 1);
      expect(JSON.stringify(after.retired)).not.toContain(gone);
      expect(join(after.retired.judgedTextHash)).toBe(join(
        before.retired?.judgedTextHash ?? before.textHash));
      expect(marketingArabicRecordRetire(after, live)).toBeNull();
    });
    it("keeps what it retired through two rounds of filing", () => {
      const rest = new Set([...live].slice(1));
      const twice = marketingArabicRecordRetire(after, rest)!;
      expect(marketingArabicRecordProblems(twice, lines(twice.lines)))
        .toEqual([]);
      expect(twice.retired.rows).toHaveLength(
        after.retired.rows.length + 1);
    });
    it("no longer covers the line that left", () => {
      expect(marketingArabicRecordProblems(after, lines(before.lines)))
        .toContain("the record is for another text");
    });
    it("refuses a record that does not hold its own text", () => {
      expect(() => marketingArabicRecordRetire(
        { ...before, textHash: "0".repeat(64) }, live)).toThrow(/own text/);
    });
  });
