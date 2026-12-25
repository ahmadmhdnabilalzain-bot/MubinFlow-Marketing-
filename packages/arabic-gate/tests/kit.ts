// Fake seats and tools for the gate's tests: no model, no checker.
import type { MarketingSeat } from "../src/approve";
import type { MarketingArabicLine, MarketingToolRun } from "../src/types";

export const LINES: MarketingArabicLine[] = [
  { id: "a", ar: "سجّل الدخول إلى حسابك على جودادي.",
    en: "Sign in to your GoDaddy account." },
  { id: "b", ar: "اختر {domain} لفتح صفحة الإعدادات.",
    en: "Select {domain} to open the settings page." },
];
export const CLEAN: MarketingToolRun[] = [
  { tool: "languagetool", ran: true, findings: [] },
  { tool: "camel", ran: true, findings: [] }];

export const PASS = "VERDICT: pass\nSAY: I find no fault in these lines.";
export const failing = (line: string, fix?: string) =>
  `VERDICT: faults\nSAY: The wording of ${line} must change.\n`
  + `FAULT ${line}: the wording is wrong` + (fix ? ` | FIX: ${fix}` : "");

/** A seat that answers from a script, one answer for each ask. */
export function seat(name: string, model: "sonnet" | "opus",
  answers: string[]): MarketingSeat & { asked: string[] } {
  const asked: string[] = [];
  return { seat: name, model: `${model}-test`, asked,
    ask: async (task) => {
      asked.push(task);
      const a = answers[Math.min(asked.length - 1, answers.length - 1)];
      return a!;
    } };
}
export const rewrite = (id: string, ar: string) =>
  `LINE ${id}: ${ar}\nSAY: I corrected line ${id}.`;
export const NOW = () => "2026-12-17T09:00:00+04:00";
