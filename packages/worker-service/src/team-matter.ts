// A job's matter on the team's queue (`senior-queue`), so a person sees
// it. The host tells the team about it; this service sends nothing to
// an operator.
import type { JobEnv } from "./jobs";

export const TEAM_MATTERS = "senior-queue";

export type Matter = { client: string; order?: string; kind: string;
  at: string; reasons: string[] };
type Filed = Matter & { seat: string; status: string };

/** Files `m` under `key`. A matter already there keeps its time, so
 * what a person did about it stands; one cleared by itself and seen
 * again is open again. */
export async function fileMatter(e: JobEnv, key: string, m: Matter):
  Promise<void> {
  const had = await e.records.get<Filed & { at: string }>(TEAM_MATTERS,
    key);
  if (had?.status === "open") {
    // marked done and seen again: it is a new matter
    const work = await e.records.get<{ of: string; done?: unknown }>(
      "senior-queue-work", key);
    if (!(work?.done && work.of === had.at && m.at > had.at)) return;
  }
  await e.records.put(TEAM_MATTERS, key,
    { ...m, seat: "operations-manager", status: "open" });
}

/** The cause is gone: the matter is no longer waiting. */
export async function clearMatter(e: JobEnv, key: string):
  Promise<void> {
  const had = await e.records.get<Filed>(TEAM_MATTERS, key);
  if (had?.status === "open") {
    await e.records.put(TEAM_MATTERS, key, { ...had, status: "cleared" });
  }
}
