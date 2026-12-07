// The jobs of finishing, kept in the database: each act is held by its
// key, so a repeat finds it from any process, and its state outlives
// the process that began it. The work runs in the process that starts
// it (an agent's run is already a unit of the queue, on a worker);
// another process that waits reads the state until it settles.
import type { FinishJob, FinishJobs } from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue } from "./kv";

const POLL_MS = 200, WAIT_MS = 10 * 60_000;

export function pgFinishJobs(db: SqlRunner, now: () => number):
FinishJobs {
  const iso = () => new Date(now()).toISOString();
  const kv = pgKeyValue(db, "finish-jobs", iso);
  const id = (c: string, i: string) => `id/${c}/${i}`;
  const by = (c: string, p: string, k: string) => `key/${c}/${p}/${k}`;
  const put = (j: FinishJob) => kv.put(id(j.client, j.id),
    JSON.stringify(j));
  const get = async (c: string, i: string) => {
    const v = await kv.get(id(c, i));
    return v === undefined ? null : JSON.parse(v) as FinishJob;
  };
  const running = new Map<string, Promise<void>>();
  return {
    byKey: async (c, p, k) => {
      const i = await kv.get(by(c, p, k));
      return i === undefined ? null : get(c, i);
    },
    byId: get,
    async start(job, work) {
      await kv.put(by(job.client, job.piece, job.key), job.id);
      await put(job);
      const settle = work(job).then(put, (e) => put({ ...job,
        state: "failed", message: String((e as Error)?.message ?? e)
          .slice(0, 300) }));
      running.set(id(job.client, job.id), settle);
    },
    async wait(c, i) {
      await running.get(id(c, i));
      const until = now() + WAIT_MS;
      for (let j = await get(c, i); j?.state === "running"
        && now() < until; j = await get(c, i)) {
        await new Promise((r) => setTimeout(r, POLL_MS));
      }
      return get(c, i);
    },
  };
}
