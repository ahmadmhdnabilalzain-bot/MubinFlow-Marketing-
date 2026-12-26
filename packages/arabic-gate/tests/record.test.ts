import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import {
  marketingArabicRecordJson, marketingArabicRecordPasses,
  marketingArabicRecordProblems, marketingArabicTextHash,
  type MarketingArabicRecord,
} from "../src/record";
import { CLEAN, LINES, NOW, PASS, rewrite, seat } from "./kit";

async function good(): Promise<MarketingArabicRecord> {
  const r = await marketingArabicApproved({ subject: "t", lines: LINES },
    { editor: seat("e", "sonnet", [PASS]), second: seat("s", "opus",
      [PASS]), writer: seat("w", "sonnet", [rewrite("a", "x")]),
    now: NOW, runTools: async () => CLEAN });
  return r.record;
}
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe("a record kept in a file", () => {
  it("keeps every line short and passes after it is read back", async () => {
    const r = copy(await good());
    r.rounds[0]!.reviews[0]!.clears.push({ ref: "F1", because: "اختبار "
      .repeat(40) });
    const json = marketingArabicRecordJson(r);
    expect(json.split("\n").every((l) => [...l].length <= 80)).toBe(true);
    expect(marketingArabicRecordPasses(JSON.parse(json), LINES)).toBe(true);
  });
});

describe("a record passes only for its own text", () => {
  it("passes for the text it was made for", async () => {
    expect(marketingArabicRecordProblems(await good(), LINES)).toEqual([]);
  });
  it("does not pass when there is no record", () => {
    expect(marketingArabicRecordPasses(undefined, LINES)).toBe(false);
    expect(marketingArabicRecordPasses(null, LINES)).toBe(false);
    expect(marketingArabicRecordPasses({}, LINES)).toBe(false);
  });
  it("does not pass for a text edited after the review", async () => {
    const edited = [{ ...LINES[0]!, ar: `${LINES[0]!.ar} جدا` }, LINES[1]!];
    const p = marketingArabicRecordProblems(await good(), edited);
    expect(p).toContain("the record is for another text");
  });
  it("does not pass when the English source changed", async () => {
    const edited = [{ ...LINES[0]!, en: "Sign in." }, LINES[1]!];
    expect(marketingArabicRecordPasses(await good(), edited)).toBe(false);
  });
  it("does not pass a held record", async () => {
    const r = copy(await good());
    r.verdict = "held";
    expect(marketingArabicRecordPasses(r, LINES)).toBe(false);
  });
  it("does not pass without the second reviewer", async () => {
    const r = copy(await good());
    r.rounds[0]!.reviews = r.rounds[0]!.reviews.slice(0, 1);
    expect(marketingArabicRecordProblems(r, LINES)).toContain(
      "no second review");
  });
  it("does not pass when a review failed", async () => {
    const r = copy(await good());
    r.rounds[0]!.reviews[1]!.verdict = "faults";
    expect(marketingArabicRecordPasses(r, LINES)).toBe(false);
  });
  it("does not pass when both reviews are of one model", async () => {
    const r = copy(await good());
    r.rounds[0]!.reviews[1]!.model = "sonnet-test";
    expect(marketingArabicRecordProblems(r, LINES)).toContain(
      "both reviews are from one model");
  });
  it("does not pass when a required checker did not run", async () => {
    const r = copy(await good());
    r.rounds[0]!.tools[1]!.ran = false;
    expect(marketingArabicRecordProblems(r, LINES)).toContain(
      "the camel checker did not run");
  });
  it("does not pass with a finding no reviewer cleared", async () => {
    const r = copy(await good());
    r.rounds[0]!.tools[0]!.findings.push({ ref: "F9", source: "languagetool",
      line: "a", excerpt: "x", message: "m" });
    expect(marketingArabicRecordProblems(r, LINES)).toEqual([
      "the editor review leaves F9 open", "the second review leaves F9 open"]);
  });
  it("hashes the lines, their order and their English", () => {
    const h = marketingArabicTextHash(LINES);
    expect(marketingArabicTextHash([...LINES].reverse())).not.toBe(h);
    expect(marketingArabicTextHash(LINES.map((l) => ({ id: l.id,
      ar: l.ar })))).not.toBe(h);
  });
});

describe("a record filed before reviews carried words", () => {
  it("still reads and passes", async () => {
    const r = copy(await good());
    for (const v of r.rounds[0]!.reviews) delete v.words;
    const json = JSON.parse(marketingArabicRecordJson(r));
    expect(JSON.stringify(json)).not.toContain("\"words\"");
    expect(marketingArabicRecordProblems(json, LINES)).toEqual([]);
  });
});
