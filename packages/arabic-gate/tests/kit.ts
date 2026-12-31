// Fake seats and tools for the gate's tests: no model, no checker.
import { pointedText } from "../../../tools/lib/points-testkit.mjs";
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

export const PASS = "VERDICT: pass\nSAID: I find no fault in these lines.";
export const failing = (line: string, fix?: string) =>
  `VERDICT: faults\nSAID: The wording of ${line} must change.\n`
  + `FAULT ${line}: the wording is wrong` + (fix ? ` | FIX: ${fix}` : "");

/** A seat that answers from a script, one answer for each ask. */
export function seat(name: string, model: "sonnet" | "opus",
  answers: string[]): MarketingSeat & { asked: string[] } {
  const asked: string[] = [];
  return { seat: name, model: `${model}-test`, asked,
    ask: async (task) => {
      asked.push(task);
      // a seat shown a ruling says it has it; no script line is used
      if (task.startsWith("The ruling on the text")) {
        asked.pop();
        return pointedText(
          "CONFIRMED: yes\nSAID: I have the ruling and leave it held.");
      }
      const a = answers[Math.min(asked.length - 1, answers.length - 1)];
      return pointedText(a!);
    } };
}
/** As the writer is asked to answer: the line, then its own words. */
export const rewrite = (id: string, ar: string) =>
  `LINE ${id}: ${ar}\nSAID: I put that line right.`;
export const NOW = () => "2026-12-17T09:00:00+04:00";
/** A writer that writes `before` until a ruling is put to it, then
 * `after`: a rewrite on a ruling changes the line. */
export function obeys(before: string, after: string) {
  const w = seat("writer", "sonnet", [before]);
  const ask = w.ask;
  w.ask = async (task) => {
    const said = await ask(task);
    return task.includes("has ruled, as data:") ? after : said;
  };
  return w;
}
