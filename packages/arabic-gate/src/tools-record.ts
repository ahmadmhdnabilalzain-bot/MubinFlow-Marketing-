// The record of the tools tier of the Arabic gate (LEDGER 4vq): the
// open-source checkers alone, no judged seat. It names the exact text
// (by hash), each tool with its version and what it found, and the
// findings a named reason clears. Pure: it reads a record, runs no tool.
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import { z } from "zod";
import { judgedProblems } from "./judged-lines";
import { Retired, retiredProblems } from "./retired";
import { marketingArabicTextHash } from "./text-hash";
import type { MarketingArabicLine } from "./types";

const Found = z.strictObject({
  tool: z.enum(["hunspell", "languagetool", "camel"]),
  line: z.string().min(1).max(80),
  excerpt: z.string().max(5000), message: z.string().max(
    MARKETING_RUNAWAY_CHARS),
  fix: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
  /** Why this finding is not a fault in the text (correct Arabic the
   * tool's dictionary lacks, or a rule that misfires); none = open. */
  clearedBecause: z.string().min(8).max(MARKETING_RUNAWAY_CHARS).optional(),
});
const Tool = z.strictObject({
  tool: z.enum(["hunspell", "languagetool", "camel"]),
  version: z.string().min(1).max(120),
  ran: z.boolean(),
  findings: z.number().int().min(0),
});
export const MarketingToolsRecord = z.strictObject({
  version: z.literal(1),
  tier: z.literal("tools"),
  subject: z.string().min(1).max(200),
  textHash: z.string().regex(/^[0-9a-f]{64}$/),
  lines: z.array(z.strictObject({ id: z.string(), ar: z.string(),
    en: z.string().optional() })).min(1).max(2000),
  date: z.string().min(10).max(40),
  retired: Retired.optional(),
  tools: z.array(Tool).length(3),
  findings: z.array(Found).max(2000),
});
export type MarketingToolsRecord = z.infer<typeof MarketingToolsRecord>;

export const MARKETING_TOOLS_TIER = ["hunspell", "languagetool",
  "camel"] as const;

/** Why a tools-tier record does not pass for this text; [] if it does. */
export function marketingToolsRecordProblems(
  raw: unknown, lines: readonly MarketingArabicLine[],
): string[] {
  const p = MarketingToolsRecord.safeParse(raw);
  if (!p.success) return ["the record is not readable"];
  const r = p.data;
  const out = judgedProblems(r.lines, lines);
  if (r.textHash !== marketingArabicTextHash(r.lines)) {
    out.push("the record is for another text");
  }
  out.push(...retiredProblems(r));
  for (const t of MARKETING_TOOLS_TIER) {
    const x = r.tools.find((y) => y.tool === t);
    if (!x?.ran) out.push(`the ${t} checker did not run`);
    else if (r.findings.filter((f) => f.tool === t).length !== x.findings) {
      out.push(`the ${t} findings do not match the record`);
    }
  }
  const open = r.findings.filter((f) => f.clearedBecause === undefined);
  if (open.length > 0) out.push(`${open.length} finding(s) are open`);
  return out;
}
