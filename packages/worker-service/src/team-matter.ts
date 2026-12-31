// A job's matter on the team's queue (`senior-queue`), so a person sees
// it. The host tells the team about it; this service sends nothing to
// an operator.
import {
  changeTeamRow, openTeamRow, TEAM_QUEUE, type MarketingAgentId,
} from "@payroll/contract";
import type { JobEnv, JobState } from "./jobs";

export const TEAM_MATTERS = TEAM_QUEUE;

export type Matter = { client: string; order?: string; kind: string;
  at: string; reasons: string[];
  /** Who is told. No row has a default owner (LEDGER, task 4). */
  seat: MarketingAgentId;
  /** Worse than a wait: a team already told is told again. */
  grave?: boolean };
type Filed = Matter & { status: string };

/** A matter marked done is left alone this long, to be mended. */
const DONE_HOLDS_MS = 3_600_000;

/** Done by a person, and the fault is still there: at once for an ad,
 * where money and days run, else an hour later. */
async function back(e: JobEnv, key: string, of: string, m: Matter) {
  const w = await e.records.get<{ of?: string; done?: { at: string } }>(
    "senior-queue-work", key);
  if (w?.of !== of || w.done === undefined) return false;
  return m.kind.startsWith("ads-") ? m.at > of
    : Date.parse(m.at) - Date.parse(w.done.at) >= DONE_HOLDS_MS;
}

/** Files `m` under `key`. A matter still open keeps its time, so what a
 * person did about it stands; one cleared by itself, or marked done with
 * the fault still standing, is open again. */
export async function fileMatter(e: JobEnv, key: string, m: Matter):
  Promise<void> {
  const had = await e.records.get<Filed>(TEAM_MATTERS, key);
  if (had?.status === "open" && !await back(e, key, had.at, m)) {
    const worse = m.grave === true && !had.grave;
    if (!worse && had.seat === m.seat
      && String(had.reasons) === String(m.reasons)) return;
    // the newest reason and agent always; a new opening when it is worse
    await changeTeamRow(e.records, key, { reasons: m.reasons, seat: m.seat,
      ...(worse ? { grave: true, at: m.at } : {}) });
    return;
  }
  await openTeamRow(e.records, key, { ...m, status: "open" });
}

const HELD_READ_BACK = "held-by-read-back";

/** A paid website order waits for the read-back page of its brief. A
 * person makes that page by command, so the hold goes to a person; it
 * clears when the job is held no more. */
export async function readBackMatter(e: JobEnv, now: JobState,
  was: JobState | undefined, at: string): Promise<void> {
  const key = `${now.client}/read-back/${now.job}`;
  if (now.lastError?.includes(HELD_READ_BACK)) {
    await fileMatter(e, key, { seat: "operations-manager", client: now.client,
      kind: "read-back-waiting", at, reasons: [now.lastError] });
  } else if (was?.lastError?.includes(HELD_READ_BACK)) {
    await clearMatter(e, key);
  }
}

/** The cause is gone: the matter is no longer waiting. */
export async function clearMatter(e: JobEnv, key: string):
  Promise<void> {
  const had = await e.records.get<Filed>(TEAM_MATTERS, key);
  if (had?.status === "open") {
    await changeTeamRow(e.records, key, { status: "cleared" });
  }
}

/** What a stopped job's matter says of how it is freed. */
export const FREES = "Mark this done when the cause is gone; the work then "
  + "goes on.";

/** The time a person marked this filing of the matter done, if so. */
async function doneAt(e: JobEnv, key: string) {
  const had = await e.records.get<Filed>(TEAM_MATTERS, key);
  const w = await e.records.get<{ of?: string; done?: { at: string } }>(
    "senior-queue-work", key);
  return had?.status === "open" && w?.of === had.at ? w.done?.at
    : undefined;
}

/** True where an open matter is marked done and the mark is not spent:
 * the job it is about runs at this pass, whatever rest it has. */
export async function freed(e: JobEnv, key: string): Promise<boolean> {
  return await doneAt(e, key) !== undefined;
}

/** Spends the mark as the run it buys starts: the matter is opened anew
 * at `at`, so one mark frees once, whatever time it carries. False where
 * there was none. */
export async function spendMark(e: JobEnv, key: string, at: string):
  Promise<boolean> {
  if (!await freed(e, key)) return false;
  await changeTeamRow(e.records, key, { at });
  return true;
}

/** Files the matter of a job that rests. One already marked done that
 * failed again since is a new matter, to be marked again. */
export async function stoppedMatter(e: JobEnv, key: string, m: Matter):
  Promise<void> {
  const done = await doneAt(e, key);
  if (done === undefined || m.at <= done) return fileMatter(e, key, m);
  await openTeamRow(e.records, key, { ...m, status: "open" });
}
