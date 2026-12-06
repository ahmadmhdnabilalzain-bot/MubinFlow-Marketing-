// A final render is analysed and put to the viewer by the host, never
// by the agent, and both are stored. The file's hash is the host's.
import { createHash } from "node:crypto";
import { MarketingAnalysis } from "@payroll/contract";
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
    viewer: "not-available", answers: [], parts: {} });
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

/** What an analysis holds, by part and by viewer question. */
export function findings(a: MarketingAnalysis): MarketingFinalFindings {
  const vp = a.parts.viewerReport;
  const parts = Object.fromEntries(Object.entries(a.parts)
    .map(([k, p]) => [k, p.status])) as MarketingFinalFindings["parts"];
  return { analysis: "stored", parts, viewer: vp.status === "present"
    ? "reported" : "not-available",
  ...(vp.status === "missing" ? { viewerWhy: vp.why } : {}),
  answers: vp.status !== "present" ? [] : vp.report.answers.map((x) =>
    x.result === "answered" ? { question: x.question, result: "answered",
      problemFound: x.problemFound, confidence: x.confidence }
      : { question: x.question, result: "not answered",
        reasonData: x.reasonData }) };
}

