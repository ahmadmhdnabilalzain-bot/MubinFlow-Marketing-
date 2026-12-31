// The auto-triage seat (the operations manager): where a job that gave
// up goes. It tries once by another route where one exists, files a
// record of what it did, and always queues a plain message to the
// client that there is a delay and when to expect the work. No person
// is asked: nothing is addressed to an operator.
import { jobAgent } from "./jobs-table";
import { seatOfSlot, seatSaid } from "./step-seats";
import { FREES, stoppedMatter } from "./team-matter";
import { delayMatter, delayed, wordsOf } from "./delay-lines";
import type { JobEnv, JobState } from "./jobs";

export const TRIAGE_SEAT = "operations-manager" as const;

export type TriageRecord = {
  seat: typeof TRIAGE_SEAT; client: string; job: string; slot: string;
  at: string; error?: string | undefined;
  alternative: "none" | "recovered" | "failed";
  /** Minutes the work was expected to take (a slow run) or to resume. */
  expectedMinutes: number;
};

/** Minutes a client is told to expect work to resume after a delay
 * (LEDGER 4xm: no days, no dates for our own work). */
export const DELAY_MINUTES = 60;

export const triageKey = (client: string, job: string, slot: string) =>
  `${client}/triage/${job}/${slot}`;

/** The team's matter of a job that gave up. */
export function triageMatter(e: JobEnv, client: string,
  s: Pick<JobState, "job" | "slot" | "lastError" | "unmended">,
  at: string) {
  // merely stopped: the step's own agent; unmended after its rounds: up
  // to the manager, never back on the maker that failed (5dp)
  const to = s.unmended ? { seat: TRIAGE_SEAT, why: [] }
    : seatSaid(s.job, s.slot, seatOfSlot(s.job, s.slot) ?? jobAgent(s.job));
  return stoppedMatter(e, triageKey(client, s.job, s.slot), {
    client, kind: "triage", at, seat: to.seat,
    reasons: [`${s.job} gave up at ${s.slot}: `
      + String(s.lastError ?? "no error was recorded"), FREES, ...to.why] });
}

/** Handles a job that gave up: one alternative try, then the message. */
export async function triage(e: JobEnv, client: string, s: JobState,
  at: string): Promise<TriageRecord> {
  let alternative: TriageRecord["alternative"] = "none";
  try {
    const alt = await e.ports.alternativeRoute?.(client, s.job, s.slot);
    if (alt) alternative = alt.ok ? "recovered" : "failed";
  } catch { alternative = "failed"; }
  const rec: TriageRecord = { seat: TRIAGE_SEAT, client, job: s.job,
    slot: s.slot, at, error: s.lastError, alternative,
    expectedMinutes: DELAY_MINUTES };
  await e.records.put("triage", `${client}/${s.job}/${s.slot}`, rec);
  await triageMatter(e, client, s, at);
  await delayed(e, client, { matter: delayMatter(s.job, s.slot), at,
    what: wordsOf(s.job) });
  return rec;
}
