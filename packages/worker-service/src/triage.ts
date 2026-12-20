// The auto-triage seat (the operations manager): where a job that gave
// up goes. It tries once by another route where one exists, files a
// record of what it did, and always queues a plain message to the
// client that there is a delay and when to expect the work. No person
// is asked: nothing is addressed to an operator.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage, dateAfter } from "./client-messages";
import type { JobEnv, JobState } from "./jobs";

export const TRIAGE_SEAT = "operations-manager";

export type TriageRecord = {
  seat: typeof TRIAGE_SEAT; client: string; job: string; slot: string;
  at: string; error?: string | undefined;
  alternative: "none" | "recovered" | "failed";
  expectedBy: string;
};

/** Days a client is told to expect work to resume after a delay. */
export const DELAY_DAYS = 2;

const wordsOf = (job: string): { en: string; ar: string } =>
  marketingClientLine(job.startsWith("website-order") ? "delay.website"
    : job.startsWith("read-post") || job === "read-day" ? "delay.report"
      : "delay.work");

/** Handles a job that gave up: one alternative try, then the message. */
export async function triage(e: JobEnv, client: string, s: JobState,
  at: string): Promise<TriageRecord> {
  let alternative: TriageRecord["alternative"] = "none";
  try {
    const alt = await e.ports.alternativeRoute?.(client, s.job, s.slot);
    if (alt) alternative = alt.ok ? "recovered" : "failed";
  } catch { alternative = "failed"; }
  const expectedBy = dateAfter(at, DELAY_DAYS);
  const rec: TriageRecord = { seat: TRIAGE_SEAT, client, job: s.job,
    slot: s.slot, at, error: s.lastError, alternative, expectedBy };
  await e.records.put("triage", `${client}/${s.job}/${s.slot}`, rec);
  const w = wordsOf(s.job);
  await queueClientMessage(e, { client, kind: "delay", at,
    key: `delay/${s.job}/${s.slot}`,
    en: marketingClientLine("delay.message",
      { what: w.en, by: expectedBy }).en,
    ar: marketingClientLine("delay.message",
      { what: w.ar, by: expectedBy }).ar });
  return rec;
}
