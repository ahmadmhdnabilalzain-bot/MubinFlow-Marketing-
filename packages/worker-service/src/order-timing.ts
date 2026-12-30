// What the order job does with the clock (LEDGER 4xm): the minutes
// told to the client, the minutes a finished step really took filed
// into the measured table, and the flag to the lead when a step runs
// slower than expected. A slow run is never shown to the client as a
// failure: the lead reads it in the triage records.
import { TRIAGE_SEAT, type TriageRecord } from "./triage";
import type { JobEnv } from "./jobs";
import { clearMatter, fileMatter } from "./team-matter";
import {
  fileStepTime, isSlow, loadTable, minutesFor, timePhrase,
} from "./step-times";

/** The time left for `steps`, in words, from the measured table. */
export async function timeLeft(e: JobEnv, steps: readonly string[]):
Promise<string> {
  return timePhrase(minutesFor(steps, await loadTable(e.records)));
}

/** Files the minutes `step` took; flags the lead when it was slow. */
export async function noteStepTime(e: JobEnv, client: string,
  order: string, step: string, took: number, at: string): Promise<void> {
  const table = await loadTable(e.records);
  await fileStepTime(e.records, step, took);
  const expected = minutesFor([step], table);
  const key = `${client}/triage/${order}/${step}/slow`;
  if (!isSlow(took, expected)) return clearMatter(e, key);
  const rec: TriageRecord = { seat: TRIAGE_SEAT, client,
    job: `order:${order}`, slot: step, at, alternative: "none",
    error: `slow: ${step} took ${Math.round(took)} minutes, `
      + `${expected} expected`, expectedMinutes: expected };
  await e.records.put("triage", `${client}/${order}/${step}/slow`, rec);
  await fileMatter(e, key, { seat: "operations-manager", client,
    order, kind: "triage", at, reasons: [rec.error!] });
}
