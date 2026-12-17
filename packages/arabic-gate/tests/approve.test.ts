import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import {
  marketingArabicRecordPasses, marketingArabicRecordProblems,
} from "../src/record";
import type { MarketingToolRun } from "../src/types";
import {
  CLEAN, failing, LINES, NOW, PASS, rewrite, seat,
} from "./kit";

const run = (d: {
  editor?: string[]; second?: string[]; writer?: string[];
  tools?: MarketingToolRun[]; lines?: typeof LINES;
}) => {
  const editor = seat("arabic-editor", "claude", d.editor ?? [PASS]);
  const second = seat("second", "gemini", d.second ?? [PASS]);
  const writer = seat("writer", "claude", d.writer ?? [rewrite("a", "x")]);
  const p = marketingArabicApproved({ subject: "t", lines: d.lines ?? LINES },
    { editor, second, writer, now: NOW,
      runTools: async () => d.tools ?? CLEAN });
  return { p, editor, second, writer };
};

describe("marketingArabicApproved", () => {
  it("approves when the editor and the second reviewer both pass", async () => {
    const { p, editor, second, writer } = run({});
    const r = await p;
    expect(r.approved).toBe(true);
    expect(editor.asked).toHaveLength(1);
    expect(second.asked).toHaveLength(1);
    expect(writer.asked).toHaveLength(0);
    expect(marketingArabicRecordPasses(r.record, r.lines)).toBe(true);
    expect(r.record.rounds[0]!.reviews.map((v) => v.family))
      .toEqual(["claude", "gemini"]);
  });

  it("asks the second reviewer only after the editor passes", async () => {
    const { p, second } = run({ editor: [failing("a")],
      writer: [rewrite("a", "سجّل الدخول إلى حسابك.")] });
    await p;
    expect(second.asked.length).toBe(0);
  });

  it("sends a fault list back to the writer and approves the rewrite",
    async () => {
      const fixed = "سجّل الدخول إلى حسابك على جودادي الآن.";
      const { p, writer, editor } = run({ editor: [failing("a"), PASS],
        writer: [rewrite("a", fixed)] });
      const r = await p;
      expect(r.approved).toBe(true);
      expect(writer.asked[0]).toContain("the wording is wrong");
      expect(editor.asked).toHaveLength(2);
      expect(r.lines[0]!.ar).toBe(fixed);
      expect(r.record.rounds).toHaveLength(2);
      expect(r.record.rounds[0]!.rewrittenBy?.seat).toBe("writer");
    });

  it("blocks when the second reviewer from the other family fails",
    async () => {
      const { p } = run({ second: [failing("b")],
        writer: [rewrite("b", "اختر {domain} لفتح الصفحة.")] });
      const r = await p;
      expect(r.approved).toBe(false);
      expect(r.record.verdict).toBe("held");
      const last = r.record.rounds.at(-1)!;
      expect(last.reviews.at(-1)!.family).toBe("gemini");
      expect(marketingArabicRecordPasses(r.record, r.lines)).toBe(false);
    });

  it("holds the text after two rewrites that still fail", async () => {
    const { p, writer } = run({ editor: [failing("a")],
      writer: [rewrite("a", "سجّل الدخول إلى حسابك على جودادي مرة أخرى."),
        rewrite("a", "سجّل دخولك إلى حسابك على جودادي.")] });
    const r = await p;
    expect(r.approved).toBe(false);
    expect(writer.asked).toHaveLength(2);
    expect(r.record.rounds).toHaveLength(3);
    expect(r.record.heldBecause).toMatch(/after 2 rewrites/);
  });

  it("refuses two seats of one family", async () => {
    const same = marketingArabicApproved({ subject: "t", lines: LINES },
      { editor: seat("e", "claude", [PASS]),
        second: seat("s", "claude", [PASS]),
        writer: seat("w", "claude", [""]), now: NOW,
        runTools: async () => CLEAN });
    await expect(same).rejects.toThrow(/other model family/);
  });

  it("holds when a required checker could not run", async () => {
    const { p, editor } = run({ tools: [CLEAN[0]!,
      { tool: "camel", ran: false, why: "not installed" }] });
    const r = await p;
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toMatch(/camel checker did not run/);
    expect(editor.asked).toHaveLength(0);
  });

  it("makes the reviewer clear or explain each tool finding", async () => {
    const finding = { source: "languagetool" as const, line: "a",
      excerpt: "جودادي", message: "x" };
    const tools: MarketingToolRun[] = [{ tool: "languagetool", ran: true,
      findings: [finding] }, CLEAN[1]!];
    const silent = await run({ tools, editor: [PASS],
      writer: [rewrite("b", "اختر {domain} لفتح الصفحة.")] }).p;
    expect(silent.approved).toBe(false);
    const said = await run({ tools, editor: ["VERDICT: pass\nCLEAR F1: "
      + "a brand name"], second: ["VERDICT: pass\nCLEAR F1: a brand name"]
    }).p;
    expect(said.approved).toBe(true);
    expect(marketingArabicRecordProblems(said.record, said.lines)).toEqual([]);
  });

  it("sends an engine fault to the writer before any reviewer reads it",
    async () => {
      const bad = [{ ...LINES[0]!, ar: "اختر {domain}, ثم احفظ." },
        LINES[1]!];
      const { p, editor, writer } = run({ lines: bad, writer: [rewrite("a",
        "اختر {domain}، ثم احفظ.")] });
      const r = await p;
      expect(writer.asked).toHaveLength(1);
      expect(editor.asked).toHaveLength(1);
      expect(r.record.rounds[0]!.reviews).toEqual([]);
      expect(r.record.rounds[0]!.engineFaults.length).toBeGreaterThan(0);
    });

  it("holds a rewrite that changes a placeholder", async () => {
    const bad = [{ ...LINES[0]!, ar: "اختر {domain}, ثم احفظ." }, LINES[1]!];
    const { p } = run({ lines: bad, writer: [rewrite("a",
      "اختر النطاق، ثم احفظ."), rewrite("a", "اختر النطاق، ثم احفظ.")] });
    const r = await p;
    expect(r.approved).toBe(false);
  });

  it("holds when a reviewer answers in no readable form", async () => {
    const { p } = run({ editor: ["I think it is fine."] });
    const r = await p;
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toMatch(/editor answered in no readable/);
  });
});
