// Review records for the guides' Arabic, made by the real gate with
// seats that pass and checkers that find nothing: the tests of what is
// served need a passing record; the review itself is tested in
// packages/arabic-gate.
import {
  marketingArabicApproved, type MarketingSeat,
} from "@payroll/marketing-arabic-gate";
import type { MarketingArabicLine } from "@payroll/marketing-arabic-gate";
import {
  marketingCommonArabicLines, marketingGuideArabicLines,
} from "../src/guide-arabic";
import { MARKETING_GUIDES } from "../src/guide";
import { marketingPlainArabicLines } from "../src/plain";

const seat = (family: "claude" | "gemini"): MarketingSeat => ({
  seat: `test-${family}`, family, model: `${family}-test`,
  ask: async () => "VERDICT: pass" });
const clean = async () => [
  { tool: "languagetool" as const, ran: true as const, findings: [] },
  { tool: "camel" as const, ran: true as const, findings: [] }];

export async function recordFor(
  subject: string, lines: MarketingArabicLine[],
): Promise<unknown> {
  const r = await marketingArabicApproved({ subject, lines }, {
    editor: seat("claude"), second: seat("gemini"), writer: seat("claude"),
    runTools: clean, now: () => "2026-12-17T09:00:00+04:00" });
  if (!r.approved) throw new Error(`test record held: ${subject}: `
    + `${r.record.heldBecause} ${JSON.stringify(r.record.rounds[0]!.engineFaults)}`);
  return r.record;
}

/** Passing records for every guide, the shared texts and the plain
 * sentences. */
export async function passingRecords(): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {
    common: await recordFor("common", marketingCommonArabicLines()),
    plain: await recordFor("plain", marketingPlainArabicLines()) };
  for (const g of MARKETING_GUIDES) {
    out[g.id] = await recordFor(g.id, marketingGuideArabicLines(g));
  }
  return out;
}
