// The gate's talks carry what the reader and the writer said; a reply
// with no words of its own is refused and asked again.
import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, failing, LINES, NOW, PASS, rewrite, seat } from "./kit";

const FIXED = "سجّل الدخول إلى حسابك.";
const run = (editor: string[], writer: string[]) => {
  const d = { editor: seat("arabic-editor", "sonnet", editor),
    second: seat("second", "opus", [PASS]),
    writer: seat("writer", "sonnet", writer),
    runTools: async () => CLEAN, now: NOW };
  return marketingArabicApproved({ subject: "t", lines: LINES }, d)
    .then((r) => ({ r, d }));
};
const texts = (t: { turns?: { text: string }[] }) => t.turns!.map((x) =>
  x.text);

describe("the Arabic gate's talk words", () => {
  it("files the writer's and the reader's own words", async () => {
    const { r } = await run([failing("a"), PASS], [rewrite("a", FIXED)]);
    expect(r.approved).toBe(true);
    const t = r.record.talks!.find((x) => x.id === "t:editor")!;
    expect(texts(t).slice(1)).toEqual(["I put that line right.",
      "I find no fault in these lines."]);
  });
  it("asks a reader with no words again, then holds the text", async () => {
    const { r, d } = await run(["VERDICT: pass"], []);
    expect(r.approved).toBe(false);
    expect(d.editor.asked.length).toBeGreaterThan(1);
  });
  it("asks a writer with no words again, then holds the text", async () => {
    const { r, d } = await run([failing("a"), PASS], [`LINE a: ${FIXED}`]);
    expect(d.writer.asked).toHaveLength(2);
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("did not say");
  });
});
