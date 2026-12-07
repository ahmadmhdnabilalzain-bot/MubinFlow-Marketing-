// The jobs of finishing, held by the queue: each act of `film_finish`
// is a unit of the kind `finish-act`, queued under the act's key. A
// worker that dies in a render loses its lease and the unit runs once
// more under the same key; the record of the act is kept once. The
// agent's `wait` reads the unit's state from the database, so it is
// the same from any process.
import type {
  FinishJob, FinishJobs, FinishPayload,
} from "@payroll/marketing/marketing";
import {
  unitByKey, unitsByPayload, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { NewWork } from "./queue";

export const FINISH_KIND = "finish-act";
const keyOf = (piece: string, key: string) => `finish:${piece}:${key}`;

/** The job a unit stands for, as the agent may read it. */
function jobOf(u: Unit): FinishJob {
  const p = u.payload as FinishPayload;
  if (u.state === "done") {
    return (u.result as { job?: FinishJob } | null)?.job
      ?? { ...p.job, state: "failed", message: "the act left no record" };
  }
  if (u.state === "failed" || u.state === "held") {
    return { ...p.job, state: "failed", message: String(u.state === "held"
      ? u.heldReason : u.lastCause ?? "the act did not finish")
      .slice(0, 300) };
  }
  return { ...p.job, state: "running" };
}

export type QueuedFinishOptions = { pollMs?: number; waitMs?: number };

/** `FinishJobs` over the queue. `push` is the host's one door for
 * work; `now` is its clock. */
export function queuedFinishJobs(db: SqlRunner,
  push: (w: NewWork) => Promise<{ unit: Unit }>, now: () => number,
  o: QueuedFinishOptions = {}): FinishJobs {
  return {
    byKey: async (c, piece, key) => {
      const u = await unitByKey(db, c, keyOf(piece, key));
      return u ? jobOf(u) : null;
    },
    byId: async (c, id) => {
      const [u] = await unitsByPayload(db, c, FINISH_KIND, ["job", "id"],
        id);
      return u ? jobOf(u) : null;
    },
    start: async (job, _work, again) => {
      await push({ client: job.client, kind: FINISH_KIND,
        key: keyOf(job.piece, job.key), payload: again });
    },
    wait: async (c, id) => {
      const until = now() + (o.waitMs ?? 30 * 60_000);
      for (;;) {
        const [u] = await unitsByPayload(db, c, FINISH_KIND,
          ["job", "id"], id);
        if (!u) return null;
        const j = jobOf(u);
        if (j.state !== "running" || now() > until) return j;
        await new Promise((r) => setTimeout(r, o.pollMs ?? 250));
      }
    },
  };
}
