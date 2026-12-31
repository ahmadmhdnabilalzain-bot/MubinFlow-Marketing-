// A reading that failed is never marked done: it is tried on the slow
// clock until it is read or the next slot of its kind replaces it. A slot
// replaced unread is recorded as not read, never as a figure. One missed
// reading tells no client; the same kind missed for a whole day is one
// team matter.
import type { JobEnv, JobState } from "./jobs";
import { jobAgent } from "./jobs-table";
import { seatSaid } from "./step-seats";
import { clearMatter, fileMatter } from "./team-matter";

const KINDS = new Set(["read-day", "read-post", "trend-watch",
  "voice-watch", "rival-study", "pacing-watch"]);

const kindOf = (job: string) => job.split(":")[0]!;
export const isReading = (job: string) => KINDS.has(kindOf(job));

/** Minutes between tries once the first ones are spent. */
export const SLOW_MINUTES = 360;
const DAY_MS = 24 * 3_600_000;
const missed = (client: string, job: string) =>
  `${client}/missed/${kindOf(job)}`;

/** Records the slot `was` could not be read before it was replaced. */
export async function notRead(e: JobEnv, was: JobState, at: string) {
  if (was.failingSince === undefined) return;
  await e.records.put("not-read",
    `${was.client}/${was.job}/${was.slot}`,
    { client: was.client, job: was.job, slot: was.slot, at,
      why: was.lastError ?? "" });
}

/** After a run of a reading: the team's matter opens once its kind has
 * been missed for a day, and closes when it is read again. */
export async function watchReading(e: JobEnv, now: JobState,
  was: JobState | undefined, at: string) {
  if (!isReading(now.job)) return;
  const key = missed(now.client, now.job);
  if (now.state === "done") {
    await e.records.put("reading-missed", key, { since: null });
    await clearMatter(e, key);
    return;
  }
  if (now.failingSince === undefined) return;
  const had = await e.records.get<{ since: string | null }>(
    "reading-missed", key);
  const since = had?.since ?? was?.failingSince ?? now.failingSince;
  await e.records.put("reading-missed", key, { since });
  if (Date.parse(at) - Date.parse(since) < DAY_MS) return;
  const to = seatSaid(now.job, now.slot, jobAgent(now.job));
  await fileMatter(e, key, { client: now.client, kind: "reading-missed",
    at: since, seat: to.seat,
    reasons: [`${kindOf(now.job)} has not been read for a day: `
      + `${now.lastError}. It is still being tried; mend the cause.`,
    ...to.why] });
}
