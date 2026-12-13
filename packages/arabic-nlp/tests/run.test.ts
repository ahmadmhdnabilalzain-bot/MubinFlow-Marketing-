// Runs the job with recorded answers. Needs python3 with
// py/requirements.txt; set ARABIC_NLP_PYTHON to that interpreter.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NlpError, analyseComments, checkRouting, pythonPath, summary }
  from "../src";

const FIX = fileURLToPath(
  new URL("./fixtures/gulf-comments.json", import.meta.url));
const fixture = JSON.parse(readFileSync(FIX, "utf8")).comments as
  { id: string; text: string; expected: { route: never } }[];
const ready = spawnSync(pythonPath(), ["-c", "import camel_tools" +
  ".tokenizers.word"]).status === 0;
const live = ready ? it : it.skip;
const input = { comments: fixture.map((c) => ({ id: c.id, text: c.text })) };

describe("arabic-nlp job (recorded answers)", () => {
  live("routes the labelled Gulf set and names the misses", async () => {
    const out = await analyseComments(input, { recorded: FIX });
    expect(out.count).toBe(fixture.length);
    const check = checkRouting(fixture, out.results);
    expect(check.wrong.map((w) => w.id)).toEqual(["c22", "c24"]);
    expect(check.wrong[0]).toMatchObject({ expected: "gulf", got: "unsure" });
    expect(check.wrong[1]).toMatchObject({ expected: "gulf", got: "msa" });
    expect(check.accuracy).toBeCloseTo(22 / 24);
  });

  live("every Gulf comment that is clear goes to gulf", async () => {
    const out = await analyseComments(input, { recorded: FIX });
    const gulf = out.results.slice(0, 9);
    expect(gulf.every((r) => r.dialect.route === "gulf")).toBe(true);
  });

  live("the summary carries the UAE limit", async () => {
    const out = await analyseComments(input, { recorded: FIX });
    expect(summary(out).join(" ")).toContain("UAE");
  });

  live("a text with no recorded answer is an error", async () => {
    await expect(analyseComments(
      { comments: [{ id: "z", text: "نص غير مسجل" }] },
      { recorded: FIX })).rejects.toBeInstanceOf(NlpError);
  });
});

describe("input", () => {
  it("refuses an empty list before running anything", async () => {
    await expect(analyseComments({ comments: [] }, { recorded: FIX }))
      .rejects.toThrow();
  });
});
