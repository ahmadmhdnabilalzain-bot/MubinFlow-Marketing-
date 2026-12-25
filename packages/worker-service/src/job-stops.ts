// The two stops that are not failures. "technical": the run could not
// be held (a council below its quorum), so it comes back by itself, the
// Operations Manager told. "held": a seat will not confirm a ruling, so
// the order waits for a person, the Account Manager told once. Neither
// gives up or tells the client the work was refused. A technical stop
// comes back at once when the client answers.
import { MARKETING_QUIET_SECONDS } from "@payroll/contract";
import { restMinutes, tellStillTrying } from "./stops";
import { fileMatter } from "./team-matter";
import { wordsOf } from "./triage";
import type { JobEnv, JobState } from "./jobs";
import type { JobResult } from "./types";

/** Minutes until a stopped run comes back: the silent call's own wait,
 * then an hour, then every six hours. */
const COMES_BACK = [MARKETING_QUIET_SECONDS / 60, 60, 360];

export function stopped(base: JobState, was: JobState | undefined,
  r: Extract<JobResult, { ok: false }>, at: string): JobState {
  const failures = (was?.slot === base.slot ? was.failures : 0) + 1;
  // the rhythm counts technical stops, not the failures before them
  const stops = r.code === "technical"
    ? (was?.slot === base.slot ? was.stops ?? 0 : 0) + 1 : 0;
  const minutes = r.code === "held" ? restMinutes(Infinity)
    : COMES_BACK[Math.min(stops, COMES_BACK.length) - 1]!;
  return { ...base, failures, lastError: r.message, state: "retrying",
    ...(stops ? { stops } : {}),
    nextTryAt: new Date(Date.parse(at) + minutes * 60_000).toISOString() };
}

/** Tells the seat whose matter the stop is; a second stop of the same
 * slot adds nothing. */
export async function stopMatter(e: JobEnv, s: JobState, r: JobResult,
  at: string): Promise<void> {
  if (r.ok) return;
  if (r.code === "technical") {
    // once it keeps stopping the client hears we are still on it
    if (s.stops === COMES_BACK.length) {
      await tellStillTrying(e, s.client, `delay/${s.job}/${s.slot}/still`,
        at, wordsOf(s.job).en);
    }
    await fileMatter(e, `${s.client}/technical/${s.job}/${s.slot}`, {
      client: s.client, kind: "technical-stop", at,
      reasons: [`${s.job} stopped at ${s.slot} and comes back by itself: `
        + r.message] });
  }
  if (r.code !== "held") return;
  const key = `${s.client}/held/${s.slot}`;
  if (await e.records.get("senior-queue", key)) return;
  await e.records.put("senior-queue", key, { client: s.client,
    order: s.slot.split(":")[0]!, piece: "-", seat: "account-manager",
    kind: "order-held", status: "open", at, reasons: [r.message],
    by: { kind: "system", id: s.job } });
}
