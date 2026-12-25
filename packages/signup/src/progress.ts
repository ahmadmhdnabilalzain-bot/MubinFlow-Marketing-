// How far the study of a new client has got, in the client's own
// terms: the brief, the seven assessments and the recommendation. A
// stage is done once its document is signed off (or released); begun
// once a version exists; otherwise it waits. Nothing of a document's
// content is read, only its name and status.
import { MARKETING_ASSESSMENT_MAKERS } from "@payroll/contract";
import type { MarketingStore } from "@payroll/marketing/marketing";

export type Stage = "waiting" | "in-progress" | "done";
export const DISCIPLINES = Object.keys(MARKETING_ASSESSMENT_MAKERS);

export type Progress = {
  brief: Stage; recommendation: Stage;
  assessments: { discipline: string; state: Stage }[];
  /** Stages done, and stages in all. */
  done: number; of: number;
};

const DONE = new Set(["signed-off", "released"]);

/** The progress, from the (artifact, status) of each stored version. */
export function progressOf(docs: { artifact: string; status: string }[]):
Progress {
  const stage = (artifact: string): Stage => {
    const mine = docs.filter((d) => d.artifact === artifact);
    if (mine.some((d) => DONE.has(d.status))) return "done";
    return mine.length > 0 ? "in-progress" : "waiting";
  };
  const assessments = DISCIPLINES.map((discipline) =>
    ({ discipline, state: stage(`assessment-${discipline}`) }));
  const brief = stage("client-brief");
  const recommendation = stage("agency-recommendation");
  const all = [brief, recommendation, ...assessments.map((a) => a.state)];
  return { brief, recommendation, assessments,
    done: all.filter((s) => s === "done").length, of: all.length };
}

/** The progress of a client's study, from the Store. */
export async function studyProgress(store: MarketingStore,
  client: string): Promise<Progress> {
  const l = await store.list(client, "document");
  const docs = l.ok ? l.records.map((r) => ({
    artifact: r.record.envelope.artifact,
    status: r.record.envelope.status })) : [];
  return progressOf(docs);
}
