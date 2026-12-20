// LEDGER 4vq: the record of the tools tier, and serving it like the
// seat tier.
import { describe, expect, it } from "vitest";
import {
  marketingArabicRecordProblems, marketingArabicTextHash,
  marketingToolsRecordProblems,
} from "../src";

const lines = [{ id: "a.b", ar: "مرحبًا بكم.", en: "Welcome." }];
const tool = (t: string, findings = 0, ran = true) => ({ tool: t,
  version: "1.0", ran, findings });
const record = (over: Record<string, unknown> = {}) => ({ version: 1,
  tier: "tools", subject: "client:x", textHash:
  marketingArabicTextHash(lines), lines, date: "2026-12-20",
  tools: [tool("hunspell"), tool("languagetool"), tool("camel")],
  findings: [], ...over });

describe("the tools-tier record", () => {
  it("passes for the text it was filed for", () => {
    expect(marketingToolsRecordProblems(record(), lines)).toEqual([]);
  });
  it("is served like a seat-tier record", () => {
    expect(marketingArabicRecordProblems(record(), lines)).toEqual([]);
  });
  it("fails when the text changed after gating", () => {
    const other = [{ ...lines[0]!, ar: "أهلًا بكم." }];
    expect(marketingArabicRecordProblems(record(), other))
      .toContain("the record is for another text");
  });
  it("fails when a tool did not run", () => {
    const r = record({ tools: [tool("hunspell"), tool("languagetool"),
      tool("camel", 0, false)] });
    expect(marketingToolsRecordProblems(r, lines))
      .toContain("the camel checker did not run");
  });
  it("fails while a finding is open, passes when it is cleared", () => {
    const f = { tool: "camel", line: "a.b", excerpt: "x", message: "m" };
    const open = record({ tools: [tool("hunspell"), tool("languagetool"),
      tool("camel", 1)], findings: [f] });
    expect(marketingToolsRecordProblems(open, lines))
      .toContain("1 finding(s) are open");
    const cleared = record({ tools: open.tools, findings: [{ ...f,
      clearedBecause: "correct Arabic the lexicon lacks" }] });
    expect(marketingToolsRecordProblems(cleared, lines)).toEqual([]);
  });
  it("fails when the findings do not match the tool's count", () => {
    const r = record({ tools: [tool("hunspell"), tool("languagetool"),
      tool("camel", 2)] });
    expect(marketingToolsRecordProblems(r, lines))
      .toContain("the camel findings do not match the record");
  });
});
