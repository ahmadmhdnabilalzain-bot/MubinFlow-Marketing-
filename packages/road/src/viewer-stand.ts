// The stand-in for the viewer who watches a final film: every question
// answered, no problem found. The road scripts it as it scripts every
// other seat; without it no film is watched, and each waits for a person.
import { MarketingViewerQuestionId } from "@payroll/contract";
import type { World } from "./world";

export type StandInViewer = World["ports"]["viewer"];

export function standInViewer(now: () => string): StandInViewer {
  const watch: StandInViewer["watch"] = async (_client, file) => ({
    ok: true, report: { file, model: "stand-in", cost: 0,
      reportedAt: now(), answers: MarketingViewerQuestionId.options
        .map((question) => ({ question, result: "answered" as const,
          problemFound: false, answerData: "Clear.", confidence: 1,
          range: { startMs: 0, endMs: 1000 } })) } });
  return { watch, listen: watch };
}
