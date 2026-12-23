// The pods this machine has started and not yet seen end, one record
// each (tools/lib/paid-jobs.mjs). A run that is killed leaves its
// record: the next one finds the pod, ends it, and keeps what it made
// for collection.
import { claim, openJobs } from "../../../tools/lib/paid-jobs.mjs";
import { findPod, terminatePod, type PodSpec } from "./runpod";
import { unstage, type Media } from "./stage";
import type { Gateway, Http } from "./gateway";

export const KIND = "edit-pod";

export type ReapOptions = { gateway: Gateway; jobs?: string | undefined;
  http?: Http; runpodBase?: string; requestMs?: number;
  sleep?: (ms: number) => Promise<void> };

/** Ends every pod left behind by a dead process or a failed ending.
 * Returns the names of the pods it ended. */
export async function reapPods(o: ReapOptions): Promise<string[]> {
  const ended: string[] = [];
  for (const r of openJobs(o.jobs, KIND)) {
    // the claim refuses a record that a live run is working on; a pid
    // used again after a restart does not hide one
    const c = claim(o.jobs, r.key);
    if (!c.rec) continue;
    try {
      const spec = { name: r.name, image: "", env: {},
        ...(o.http ? { http: o.http } : {}),
        ...(o.runpodBase ? { base: o.runpodBase } : {}),
        ...(o.requestMs ? { requestMs: o.requestMs } : {}) } as PodSpec;
      const pod = await findPod(spec);
      if (pod) {
        await terminatePod(pod.id, o.runpodBase, o.http, o.sleep,
          o.requestMs);
        ended.push(r.name);
      }
      const done = await o.gateway.get(`jobs/${r.id}/out/status.json`);
      // what was made is paid for: the record stays for its collection
      if (done) c.put({ ...c.rec, orphan: false, at: r.at });
      else {
        await unstage(o.gateway, (r.media as Media | undefined)?.in ?? []);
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
