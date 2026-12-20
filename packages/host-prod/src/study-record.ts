// The record of an order's profile study (LEDGER 4um): kept beside the
// form so the client's study page can show it. The order's step runs
// the study once; a record that is done is not made again, one that
// failed is made again when the step is retried. It holds the report
// and the handles read, never a price (4ro).
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { studyOrder, type StudyPorts } from "./study-order";

export const STUDY_COLLECTION = "social-study";
/** The queue's kind of the order's study step. */
export const STUDY_KIND = "profile-study";

export type StudyRecord =
  | { state: "done"; handles: string[]; report: unknown; at: string }
  | { state: "failed"; code: string; message: string; at: string };

const key = (client: string, order: string) => `${client}/${order}`;

/** The study of an order, or undefined while there is none. */
export const readStudy = (r: ServiceRecords, client: string,
  order: string) => r.get<StudyRecord>(STUDY_COLLECTION,
  key(client, order));

/** Runs the study of an order and keeps the record. A missing form or
 * Instagram handle is kept as a failed record that says so; a reader
 * that throws is left to the caller to retry. */
export async function runProfileStudy<A, R>(r: ServiceRecords,
  client: string, order: string, ports: StudyPorts<A, R>,
  at: () => string, rivals: string[] = []): Promise<StudyRecord> {
  const was = await readStudy(r, client, order);
  if (was?.state === "done") return was;
  const s = await studyOrder(r, client, order, ports, rivals);
  const rec: StudyRecord = s.ok ? { state: "done", handles: s.handles,
    report: s.report, at: at() } : { state: "failed", code: s.code,
    message: s.message, at: at() };
  await r.put(STUDY_COLLECTION, key(client, order), rec);
  return rec;
}

/** The order's study step as the queue's handler calls it: one run,
 * the outcome as a plain answer. A reader that throws is a retry. */
export const studyStep = <A, R>(r: ServiceRecords,
  ports: StudyPorts<A, R>, at: () => string) =>
  async (client: string, order: string):
  Promise<{ ok: boolean; message?: string }> => {
    try {
      const s = await runProfileStudy(r, client, order, ports, at);
      return s.state === "done" ? { ok: true }
        : { ok: true, message: `the study is kept as failed: ${s.message}` };
    } catch (e) {
      return { ok: false, message: (e as Error).message };
    }
  };
