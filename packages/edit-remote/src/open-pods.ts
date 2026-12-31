// The pods this machine has started and not yet seen end, one record
// each (tools/lib/paid-jobs.mjs). A run that is killed leaves its
// record. A young pod is left to finish, to be collected; one past its
// time limit is ended. A record goes only once its pod is confirmed gone.
import { claim, openJobs } from "../../../tools/lib/paid-jobs.mjs";
import { findPod, MAX_POD_MINUTES, terminatePod, type PodSpec }
  from "./runpod";
import { unstage, type Media } from "./stage";
import type { Gateway, Http } from "./gateway";

export const KIND = "edit-pod";
/** How long a record and its media are kept. */
const KEPT_MS = 7 * 24 * 3_600_000;

export type ReapOptions = { gateway: Gateway; jobs?: string | undefined;
  http?: Http; runpodBase?: string; requestMs?: number;
  now?: () => number; sleep?: (ms: number) => Promise<void> };

/** Whether a recorded pod may still be doing its work. */
export const young = (rec: Record<string, any>,
  now = Date.now()) => !rec.orphan
  && now - (rec.startedAt ?? 0) < MAX_POD_MINUTES * 60_000;

export function findNamed(o: ReapOptions, name: string) {
  return findPod({ name, image: "", env: {},
    ...(o.http ? { http: o.http } : {}),
    ...(o.runpodBase ? { base: o.runpodBase } : {}),
    ...(o.requestMs ? { requestMs: o.requestMs } : {}) } as PodSpec);
}

/** Ends the pod of this name; returns true when there was one to end.
 * Throws where it could not be seen or ended. */
export async function endNamed(o: ReapOptions, name: string) {
  const pod = await findNamed(o, name);
  if (!pod) return false;
  await terminatePod(pod.id, o.runpodBase, o.http, o.sleep, o.requestMs);
  return true;
}

/** Ends every pod left behind that has finished or run out of time.
 * Returns the names of the pods it ended. */
export async function reapPods(o: ReapOptions): Promise<string[]> {
  const ended: string[] = [];
  for (const r of openJobs(o.jobs, KIND)) {
    const c = claim(o.jobs, r.key);
    if (!c.rec) { c.done(); continue; }
    try {
      const media = r.media as Media | undefined;
      const now = (o.now ?? Date.now)();
      const stale = Date.now() - r.at > KEPT_MS;
      const done = await o.gateway.get(`jobs/${r.id}/out/status.json`);
      // still rendering, and in time: left to finish
      if (!done && !stale && young(c.rec, now)) continue;
      if (!c.rec.ended && await endNamed(o, r.name)) ended.push(r.name);
      // what was made is paid for: the record stays for its collection
      if (done && !stale) {
        c.put({ ...c.rec, orphan: false, ended: true, at: r.at });
      }
      else {
        await unstage(o.gateway, [...media?.in ?? [],
          ...stale ? media?.out ?? [] : []]);
        c.drop();
      }
    } catch (e) {
      console.error(`a pod named ${r.name} may still be running and could `
        + `not be ended (${(e as Error).message}): check RunPod`);
    } finally {
      c.done();
    }
  }
  return ended;
}
