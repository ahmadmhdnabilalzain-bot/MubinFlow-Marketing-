// A final render is analysed and put to the viewer by the host, never
// by the agent, and both are stored. The file's hash is the host's.
import { createHash } from "node:crypto";
import {
  MARKETING_ATTENTION_QUESTIONS, MARKETING_VIEWER_SOUND_QUESTIONS,
  MarketingAnalysis, MarketingViewerQuestionId,
} from "@payroll/contract";
import {
  marketingAttentionHolds, marketingViewerHolds,
} from "@payroll/engine/marketing";
import type { MarketingToolEnv } from "./toolhost-types";

const cut = (s: string, n: number) => s.replace(/[^\x20-\x7e]/g, "?")
  .slice(0, n) || "no reason";

/** The sha-256 of a stored file, read through Files. */
export async function marketingHashOfFile(env: MarketingToolEnv,
  ref: string) {
  const r = await env.ports.files.read(env.run.client, ref);
  if (!r.ok) return null;
  return createHash("sha256").update(r.bytes).digest("hex");
}

/** What the agent may say of the analysis and the viewer. */
export type MarketingFinalFindings = {
  analysis: "stored" | "not-available"; analysisWhy?: string;
  viewer: "reported" | "not-available"; viewerWhy?: string;
  answers: { question: string; result: string; problemFound?: boolean;
    confidence?: number; reasonData?: string }[];
  parts: Record<string, "present" | "missing">;
  /** Held for the client's own look and listen; never passed. */
  heldForClient: string[];
};

async function viewerPart(env: MarketingToolEnv, file: string) {
  const { run, ports } = env;
  try {
    const v = await ports.viewer.watch(run.client, file);
    if (v.ok && v.report.file === file) {
      return { part: { status: "present" as const, report: v.report } };
    }
    return { part: { status: "missing" as const, why: cut(v.ok
      ? "the report is for another file" : v.message, 200) } };
  } catch {
    return { part: { status: "missing" as const,
      why: "the viewer failed" } };
  }
}

/** Analyses a final file, asks the viewer, stores the analysis with the
 * report in it, and says what each found. A part that is missing says
 * so: nothing here turns "not answered" into "passed". */
export async function marketingFinalChecks(env: MarketingToolEnv,
  file: string): Promise<MarketingFinalFindings> {
  const { run, ports } = env;
  const none = (why: string): MarketingFinalFindings => ({
    analysis: "not-available", analysisWhy: cut(why, 200),
    viewer: "not-available", answers: [], parts: {},
    heldForClient: [...MarketingViewerQuestionId.options] });
  let a;
  try { a = await ports.media.analyse(run.client, file); } catch {
    return none("the analysis failed");
  }
  if (!a.ok) return none(a.message);
  const v = await viewerPart(env, file);
  const made = MarketingAnalysis.safeParse({ ...a.analysis, client:
    run.client, file, parts: { ...a.analysis.parts,
      viewerReport: v.part } });
  if (!made.success) return none("the analysis is not in its shape");
  const w = await ports.store.create(run.client, "analysis", made.data);
  if (!w.ok && w.code !== "exists") return none("the analysis was not kept");
  return findings(made.data);
}

/** Whether the analysis says the file has a sound track. When the
 * technical part is missing it is not known, and sound is assumed. */
function hasSound(a: MarketingAnalysis): boolean {
  const t = a.parts.technical;
  return t.status !== "present" || t.audio !== undefined;
}

/** The questions the viewer did not answer: all when it gave no
 * report. They hold the deliverable for the client; none is passed. A
 * sound question marked not applicable holds when the file has sound.
 * An attention question held by a problem found or by `not-applicable`
 * is held too, so the deliverable carries it, and the rule that lets
 * the expert decide, which reads what the deliverable carries, leaves
 * the piece for a person. */
export function marketingHeldQuestions(a: MarketingAnalysis): string[] {
  const v = a.parts.viewerReport;
  const answers = v.status === "present" ? v.report.answers : undefined;
  const base = marketingViewerHolds(answers,
    MarketingViewerQuestionId.options, { questions:
      MARKETING_VIEWER_SOUND_QUESTIONS, hasSound: hasSound(a) });
  const more = marketingAttentionHolds(answers,
    MARKETING_ATTENTION_QUESTIONS);
  return [...new Set([...base, ...more])];
}

/** The held questions the viewer answered and found a problem in: the
 * rest are held because it did not answer. */
export function marketingFoundQuestions(a: MarketingAnalysis): string[] {
  const v = a.parts.viewerReport;
  const said = v.status === "present" ? v.report.answers : [];
  return marketingHeldQuestions(a).filter((q) => said.some((x) =>
    x.question === q && x.result === "answered" && x.problemFound));
}

/** What an analysis holds, by part and by viewer question. A question
 * the viewer did not answer, or every question when it gave no report,
 * is "not answered" and held for the client. */
export function findings(a: MarketingAnalysis): MarketingFinalFindings {
  const vp = a.parts.viewerReport;
  const parts = Object.fromEntries(Object.entries(a.parts)
    .map(([k, p]) => [k, p.status])) as MarketingFinalFindings["parts"];
  const why = vp.status === "missing" ? vp.why : "";
  const answers = vp.status === "present" ? vp.report.answers.map((x) =>
    x.result === "answered" ? { question: x.question, result: "answered",
      problemFound: x.problemFound, confidence: x.confidence }
      : x.result === "not-answered" ? { question: x.question,
        result: "not answered", reasonData: x.reasonData }
        : { question: x.question, result: "not applicable",
          reasonData: x.reasonData })
    : MarketingViewerQuestionId.options.map((q) => ({ question: q,
      result: "not answered", reasonData: `viewer not answered: ${why}` }));
  return { analysis: "stored", parts, viewer: vp.status === "present"
    ? "reported" : "not-available",
  ...(vp.status === "missing" ? { viewerWhy: why } : {}), answers,
  heldForClient: marketingHeldQuestions(a) };
}
