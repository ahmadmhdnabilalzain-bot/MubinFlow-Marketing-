// Turns the stored facts into exactly what the engine's readiness
// gate takes. No rule of its own: a missing fact is left out and the
// engine holds the piece for it; the service names what was missing.
import type { MarketingAnalysis } from "@payroll/contract";
import type { MarketingArabicFacts } from "./arabic-facts";

/** What the check needs from the operator's settings. */
export type MarketingArabicSettings = {
  transcriptThresholds: { fail: number };
  minViewerConfidence: number;
};

const QUESTION = "names-and-prices-said";

/** The transcript of an analysis: its lines in time order, or
 * `undefined` when the analysis has none. */
export function marketingArabicTranscript(a: MarketingAnalysis | undefined) {
  const t = a?.parts.transcript;
  if (!t || t.status !== "present") return undefined;
  return [...t.lines].sort((x, y) => x.startMs - y.startMs)
    .map((l) => l.textData).join(" ");
}

/** The viewer's answer on the speech, from a report of this file. */
export function marketingArabicViewer(
  a: MarketingAnalysis | undefined, file: string | undefined,
) {
  const v = a?.parts.viewerReport;
  if (!v || v.status !== "present" || v.report.file !== file) {
    return undefined;
  }
  const x = v.report.answers.find((r) => r.question === QUESTION);
  if (!x) return undefined;
  return x.result === "answered"
    ? { question: QUESTION, result: "answered" as const,
      problemFound: x.problemFound, confidence: x.confidence }
    : { question: QUESTION, result: "not-applicable" as const };
}

function speechOf(f: MarketingArabicFacts, s: MarketingArabicSettings,
  analysis: MarketingAnalysis | undefined) {
  if (!f.file || !f.terms) return undefined;
  const transcript = marketingArabicTranscript(analysis);
  const viewer = marketingArabicViewer(analysis, f.master);
  const c = f.confirmation;
  return { fileHash: f.file.hash, minViewerConfidence: s.minViewerConfidence,
    compare: { transcriptThresholds: { fail: s.transcriptThresholds.fail },
      protectedTerms: f.terms },
    ...(transcript === undefined ? {} : { transcript }),
    ...(viewer ? { viewer } : {}),
    ...(c ? { clientConfirmed: { fileHash: c.fileHash, at: c.at } } : {}) };
}

/** The engine's input for one piece. */
export function marketingArabicEngineInput(
  f: MarketingArabicFacts, s: MarketingArabicSettings | undefined,
  analysis: MarketingAnalysis | undefined,
) {
  const t = f.texts;
  const speech = s ? speechOf(f, s, analysis) : undefined;
  const r = f.review;
  return {
    texts: { ...(t?.captionData === undefined ? {}
      : { caption: t.captionData }),
    ...(t?.speechScriptData === undefined ? {}
      : { speechScript: t.speechScriptData }),
    onScreen: t?.onScreenData ?? [] },
    brandSheetConfirmed: f.sheetState === "released",
    ...(r ? { review: { author: r.author, reviewer: r.reviewer,
      verdict: r.verdict, findings: r.findings,
      ...(r.textsVersion === undefined ? {}
        : { textsVersion: r.textsVersion }) } } : {}),
    ...(t ? { textsVersion: t.version } : {}),
    ...(speech ? { speech } : {}),
    ...(f.lettering ? { lettering: { setByRenderer:
      f.lettering.setByRenderer, confirmedOnFrames: !!f.confirmation } }
      : {}),
    arabicCheck: f.arabicCheckOn, clientHasLooked: !!f.confirmation,
  };
}
