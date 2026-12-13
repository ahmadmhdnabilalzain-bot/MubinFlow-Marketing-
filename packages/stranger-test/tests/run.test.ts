import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readBackCheck, reads, type ReadBack } from "../src/readback";
import { writeReport } from "../src/report";
import { RecordedSession, type Recorded } from "../src/recorded";
import { strangerTest } from "../src/run";
import type { Brief } from "../src/types";
import { BARS, DISC } from "./fixtures";

const brief: Brief = { name: "Bars", sector: "finance",
  feelings: ["solid"] };
const view = (name: string): Recorded => ({ calls: [
  { name: "see_mark", input: {} },
  { name: "submit_reading", input: { name, sector: "finance",
    feeling: ["solid", "a", "b"] } }] });

describe("read back", () => {
  it("accepts the name inside noise, folded", () => {
    expect(reads("Nour", "~ NOUR |")).toBe(true);
    expect(reads("Nour", "Nur")).toBe(false);
  });
  it("is unsure with no reader", async () => {
    expect((await readBackCheck(BARS, brief, undefined)).verdict)
      .toBe("unsure");
  });
  it("fails where a fake reader loses the name at small sizes",
    async () => {
      const fake: ReadBack = async (png) => (png.length > 400
        ? "Bars" : "");
      const c = await readBackCheck(BARS, brief, fake, [16, 256]);
      expect(c.verdict).toBe("failed");
      expect(c.summary).toContain("16");
    });
  it("passes a fake that always reads it, asking the right language",
    async () => {
      const langs: string[] = [];
      const fake: ReadBack = async (_p, lang) => {
        langs.push(lang); return "bars";
      };
      const c = await readBackCheck(BARS, { ...brief, lang: "ar" }, fake);
      expect(c.verdict).toBe("passed");
      expect(new Set(langs)).toEqual(new Set(["ar"]));
    });
  it("records a reader that throws", async () => {
    const c = await readBackCheck(BARS, brief, async () => {
      throw new Error("no data");
    }, [32]);
    expect(c.verdict).toBe("failed");
  });
});

describe("the whole test", () => {
  it("passes a good mark with every check", async () => {
    const r = await strangerTest({ svg: BARS, brief,
      readBack: async () => "BARS",
      session: new RecordedSession(Array(10).fill(view("bars"))),
      model: "fake" });
    expect(r.checks.map((c) => c.verdict)).toEqual(["passed", "passed",
      "passed", "passed", "unsure"]);
    expect(r.verdict).toBe("unsure");
    expect(r.costMicros).toBe(10000);
  });
  it("fails a plain disc even when the viewers read it", async () => {
    const r = await strangerTest({ svg: DISC, brief,
      readBack: async () => "bars" });
    expect(r.verdict).toBe("failed");
  });
  it("is unsure with no model session at all", async () => {
    const r = await strangerTest({ svg: BARS, brief,
      readBack: async () => "bars" });
    expect(r.verdict).toBe("unsure");
  });
  it("writes stranger.json and stranger.md with evidence", async () => {
    const r = await strangerTest({ svg: BARS, brief });
    const f = writeReport(r, join(mkdtempSync(join(tmpdir(), "st-")),
      "out"));
    expect(JSON.parse(readFileSync(f.json, "utf8")).checks).toHaveLength(5);
    const md = readFileSync(f.md, "utf8");
    expect(md).toContain("Checked by automated readers");
    expect(md).toContain("## Small and blurred");
  });
});
