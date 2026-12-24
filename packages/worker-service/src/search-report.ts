// What the month report is made from (SEO-L3): figures that were read,
// never made up. Search Console's clicks, impressions and position when
// the client has connected it, and the result of the AI-answer check
// (the agreed questions put to the model, and whether the client was
// named). A figure that was not read is not shown: the lines say so
// plainly, in the client's languages, from the client store (LEDGER 4me).
import type { MarketingLang } from "@payroll/contract";
import { named, type Words } from "./search-set";

/** Questions the AI-answer check may put in one month, unless the
 * order's plan says another number. Cheap and capped (SEO-L3). */
export const ANSWER_CHECKS_PER_MONTH = 5;

export type ConsoleFacts =
  | { state: "not-connected" }
  | { state: "failed"; why: string }
  | { state: "read"; from: string; to: string; clicks: number;
    impressions: number; position?: number };

export type AnswerFacts =
  | { state: "none" }
  | { state: "failed"; why: string }
  | { state: "checked"; asked: number; named: number; cap: number;
    questions: { question: string; named: boolean }[] };

export type ReportFacts = { searchConsole: ConsoleFacts;
  answers: AnswerFacts };

/** The order's plan: what one month of it includes. */
export type SearchPlan = { answerChecks: number };

export const answerCap = (o: { plan?: SearchPlan }): number =>
  o.plan?.answerChecks ?? ANSWER_CHECKS_PER_MONTH;

/** Nothing read, nothing asked: the facts of a host with no doors. */
export const noFacts = (): ReportFacts => ({
  searchConsole: { state: "not-connected" }, answers: { state: "none" } });

const round = (n: number, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d);

function consoleLine(c: ConsoleFacts): Words {
  const one = (id: string, v: (l: "en" | "ar") => Record<string, string> =
    () => ({})) => named(`report.${id}`, v);
  if (c.state === "not-connected") return one("gsc.none");
  if (c.state === "failed") return one("gsc.failed");
  const v = () => ({ from: c.from, to: c.to, clicks: String(c.clicks),
    impressions: String(c.impressions), position: c.position === undefined
      ? "-" : round(c.position) });
  return c.impressions === 0 || c.position === undefined
    ? one("gsc.empty", v) : one("gsc.read", v);
}

function answerLine(a: AnswerFacts): Words {
  const v = () => a.state === "checked" ? { asked: String(a.asked),
    named: String(a.named) } : {};
  return named(a.state === "checked" ? "report.ai.line"
    : a.state === "failed" ? "report.ai.failed" : "report.ai.none", v);
}

/** The figures block of the report: one line for Search Console and one
 * for the AI-answer check, in each language. */
export function figuresOf(f: ReportFacts): Words {
  const lines = [consoleLine(f.searchConsole), answerLine(f.answers)];
  return { en: lines.map((l) => l.en).join("\n"),
    ar: lines.map((l) => l.ar).join("\n") };
}

/** The figures block in the chosen languages only (5bf). */
export function figuresText(f: ReportFacts,
  langs: readonly MarketingLang[]): string {
  const all = figuresOf(f);
  return langs.map((l) => all[l]).join("\n\n");
}
