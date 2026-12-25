import { describe, expect, it } from "vitest";
import { marketingArabicApproved, type MarketingSeat } from "../src/approve";
import {
  marketingArabicRecordPasses, marketingArabicRecordProblems,
  MarketingArabicRecord,
} from "../src/record";
import type { MarketingToolRun } from "../src/types";
import {
  CLEAN, failing, LINES, NOW, PASS, rewrite, seat,
} from "./kit";

const run = (d: {
  editor?: string[]; second?: string[]; writer?: string[];
  tools?: MarketingToolRun[]; lines?: typeof LINES;
}) => {
  const editor = seat("arabic-editor", "sonnet", d.editor ?? [PASS]);
  const second = seat("second", "opus", d.second ?? [PASS]);
  const writer = seat("writer", "sonnet", d.writer ?? [rewrite("a", "x")]);
  const p = marketingArabicApproved({ subject: "t", lines: d.lines ?? LINES },
    { editor, second, writer, now: NOW,
      runTools: async () => d.tools ?? CLEAN });
  return { p, editor, second, writer };
};

const READS = "SAID: it reads well.\n";
const DONE = "SAID: done.\nLINE a: x";
describe("marketingArabicApproved", () => {
  it("approves when the editor and the second reviewer both pass", async () => {
    const { p, editor, second, writer } = run({});
    const r = await p;
    expect(r.approved).toBe(true);
    expect(editor.asked).toHaveLength(1);
    expect(second.asked).toHaveLength(1);
    expect(writer.asked).toHaveLength(0);
    expect(marketingArabicRecordPasses(r.record, r.lines)).toBe(true);
    expect(r.record.rounds[0]!.reviews.map((v) => v.model))
      .toEqual(["sonnet-test", "opus-test"]);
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

  it("blocks when the second check on the stronger model fails",
    async () => {
      const { p } = run({ second: [failing("b")],
        writer: [rewrite("b", "اختر {domain} لفتح الصفحة.")] });
      const r = await p;
      expect(r.approved).toBe(false);
      expect(r.record.verdict).toBe("held");
      const last = r.record.rounds.at(-1)!;
      expect(last.reviews.at(-1)!.model).toBe("opus-test");
      expect(marketingArabicRecordPasses(r.record, r.lines)).toBe(false);
    });

  it("takes the meaning a reader asked for, though the words differ",
    async () => {
      // 22 December: the editor asked for a missing clause, the word
      // comparison refused it twice, and the paid text was lost
      const lines = [{ id: "a", en: "Most business software is sold in "
        + "separate modules.",
      ar: "للتسويق جوانب كثيرة، ولتسويقكم نظام واحد يجمعها." }];
      const asked = "تُباع معظم برامج الأعمال في وحدات منفصلة.";
      const { p, writer } = run({ lines, editor: [failing("a", asked),
        PASS], writer: [rewrite("a", asked)] });
      const r = await p;
      expect(r.approved).toBe(true);
      expect(r.lines[0]!.ar).toBe(asked);
      expect(writer.asked).toHaveLength(1);
    });

  it("still holds a line with no English to the reader's own words",
    async () => {
      const lines = [{ id: "a",
        ar: "لا نشارك بياناتكم مع أي طرف آخر دون موافقتكم." }];
      const flipped = "نشارك بياناتكم مع أي طرف آخر دون موافقتكم.";
      const { p } = run({ lines, editor: [failing("a")],
        writer: [rewrite("a", flipped)] });
      expect((await p).approved).toBe(false);
    });

  it("puts the right-to-left mark itself before a Latin name", async () => {
    const lines = [{ id: "a", en: "GoDaddy keeps the names of your sites.",
      ar: "تحفظ GoDaddy أسماء مواقعكم." }];
    const { p, writer } = run({ lines, editor: [failing("a"), PASS],
      writer: [rewrite("a", "GoDaddy تحفظ أسماء مواقعكم.")] });
    const r = await p;
    expect(r.approved).toBe(true);
    expect(r.lines[0]!.ar.startsWith("\u200F")).toBe(true);
    expect(writer.asked).toHaveLength(1);
  });

  it("holds the text after three rewrites that still fail", async () => {
    const { p, writer } = run({ editor: [failing("a")],
      writer: [rewrite("a", "سجّل الدخول إلى حسابك على جودادي مرة أخرى."),
        rewrite("a", "سجّل دخولك إلى حسابك على جودادي."),
        rewrite("a", "سجّل الدخول إلى حسابك على جودادي اليوم.")] });
    const r = await p;
    expect(r.approved).toBe(false);
    expect(writer.asked).toHaveLength(3);
    expect(r.record.rounds).toHaveLength(4);
    expect(r.record.heldBecause).toMatch(/after 3 rewrites/);
  });

  it("refuses two seats of one model", async () => {
    const same = marketingArabicApproved({ subject: "t", lines: LINES },
      { editor: seat("e", "sonnet", [PASS]),
        second: seat("s", "sonnet", [PASS]),
        writer: seat("w", "sonnet", [""]), now: NOW,
        runTools: async () => CLEAN });
    await expect(same).rejects.toThrow(/different model/);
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
    const said = await run({ tools, editor: [READS
      + "VERDICT: pass\nCLEAR F1: "
      + "a brand name"], second: [READS
      + "VERDICT: pass\nCLEAR F1: a brand name"]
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

describe("a rewrite may not flip a negation or a figure", () => {
  it("holds a writer who turns a negation into its opposite", async () => {
    const lines = [{ id: "a", ar: "لا يمكن حفظ السجل الآن 48 ساعة." },
      LINES[1]!];
    const bad = [{ ...lines[0]!, ar: "يمكن حفظ السجل الآن." },
      LINES[1]!];
    const stray = [{ ...lines[0]!, ar: "لا يمكن حفظ السجل الآن, ثم 48." },
      LINES[1]!];
    const w = seat("w", "sonnet", [rewrite("a", bad[0]!.ar)]);
    const r = await marketingArabicApproved({ subject: "t", lines: stray },
      { editor: seat("e", "sonnet", [PASS]), second: seat("s", "opus",
        [PASS]), writer: w, now: NOW, runTools: async () => CLEAN });
    expect(r.approved).toBe(false);
    const drift = r.record.rounds[1]!.engineFaults.map((f) => f.message);
    expect(drift.join(" ")).toMatch(/must not differ|dropped/);
  });
});

describe("what the gate does with a checker's finding and a seat", () => {
  const finding = { source: "languagetool" as const, line: "a",
    excerpt: "جودادي", message: "spelling" };
  const tools: MarketingToolRun[] = [{ tool: "languagetool", ran: true,
    findings: [finding] }, CLEAN[1]!];
  const go = (editor: string[], known?: string[]) => marketingArabicApproved(
    { subject: "t", lines: LINES, ...(known ? { known } : {}) },
    { editor: seat("e", "sonnet", editor), second: seat("s", "opus",
      [READS
      + "VERDICT: pass\nCLEAR F1: a brand name"]), writer: seat("w", "sonnet",
      [DONE]), now: NOW, runTools: async () => tools });

  it("does not show a known word to the reviewers", async () => {
    const r = await go([PASS], ["جودادي"]);
    expect(r.approved).toBe(true);
    expect(r.record.rounds[0]!.tools[0]!.findings).toEqual([]);
    expect(r.record.known).toBe("جودادي");
  });
  it("asks a reviewer again for the findings it left unanswered", async () => {
    const e = seat("e", "sonnet", [PASS, READS
      + "VERDICT: pass\nCLEAR F1: brand"]);
    const r = await marketingArabicApproved({ subject: "t", lines: LINES },
      { editor: e, second: seat("s", "opus",
        [READS
      + "VERDICT: pass\nCLEAR F1: brand"]), writer: seat("w", "sonnet",
        [DONE]), now: NOW, runTools: async () => tools });
    expect(e.asked).toHaveLength(2);
    expect(e.asked[1]).toContain("F1 unanswered");
    expect(r.approved).toBe(true);
  });
  it("holds the text, and does not pass it, when a seat is down", async () => {
    const down: MarketingSeat = { seat: "second-reviewer",
      model: "g", pauseMs: 0,
      ask: async () => { throw new Error("HTTP 524"); } };
    const r = await marketingArabicApproved({ subject: "t", lines: LINES },
      { editor: seat("e", "sonnet", [PASS]), second: down,
        writer: seat("w", "sonnet", [DONE]), now: NOW,
        runTools: async () => CLEAN });
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toMatch(
      /second-reviewer seat did not answer: HTTP 524/);
    expect(marketingArabicRecordPasses(r.record, r.lines)).toBe(false);
    expect(MarketingArabicRecord.safeParse(r.record).success).toBe(true);
    expect(r.record.rounds[0]!.reviews).toHaveLength(1);
  });
  it("does not count a clear with no reference or no reason", async () => {
    const e = seat("e", "sonnet", [READS
      + "VERDICT: pass\nCLEAR: brand\nCLEAR F1: x",
      READS
      + "VERDICT: pass\nCLEAR F1: a brand name"]);
    const r = await marketingArabicApproved({ subject: "t", lines: LINES },
      { editor: e, second: seat("s", "opus",
        [READS
      + "VERDICT: pass\nCLEAR F1: a brand name"]), writer: seat("w",
        "sonnet", [DONE]), now: NOW, runTools: async () => tools });
    expect(e.asked).toHaveLength(2);
    expect(MarketingArabicRecord.safeParse(r.record).success).toBe(true);
    expect(r.approved).toBe(true);
  });
});
