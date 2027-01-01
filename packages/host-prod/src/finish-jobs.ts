// The jobs of finishing, held by the queue: each act of `film_finish`
// is a unit of the kind `finish-act`, queued under the act's key. A
// worker that dies in a render loses its lease and the unit runs once
// more under the same key; the record of the act is kept once. The
// agent's `wait` reads the unit's state from the database, so it is
// the same from any process.
import {
  marketingWorkScope, type FinishJob, type FinishJobs,
  type FinishPayload,
} from "@payroll/marketing/marketing";
import {
  unitByKey, unitsByPayload, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { NewWork } from "./queue";

export const FINISH_KIND = "finish-act";
const keyOf = (scope: string, piece: string, key: string) =>
  `finish:${scope}:${piece}:${key}`;
/** The key of a unit queued before the key named its work. */
const bareKeyOf = (piece: string, key: string) => `finish:${piece}:${key}`;
const scopeOf = (u: Unit) =>
  marketingWorkScope((u.payload as FinishPayload).run.task);

/** The job a unit stands for, as the agent may read it, with the work
 * of the run that asked for it. */
const jobOf = (u: Unit): FinishJob =>
  ({ ...stateOf(u), scope: scopeOf(u) });

function stateOf(u: Unit): FinishJob {
  const p = u.payload as FinishPayload;
  if (u.state === "done") {
    return (u.result as { job?: FinishJob } | null)?.job
      ?? { ...p.job, state: "failed", message: "the act left no record" };
  }
  if (u.state === "failed" || u.state === "held") {
    return { ...p.job, state: "failed", message: String(u.state === "held"
      ? u.heldReason : u.lastCause ?? "the act did not finish")
 };
  }
  return { ...p.job, state: "running" };
}

/** Whether a finishing act of the piece's key is queued or running for
 * the order; a job or a calendar with no order counts for any. */
export async function finishOpen(db: SqlRunner, client: string,
  piece: string, jobNumber: string | undefined): Promise<boolean> {
  const units = await unitsByPayload(db, client, FINISH_KIND,
    ["job", "piece"], piece);
  return units.some((u) => {
    const theirs = (u.payload as FinishPayload).run.task.jobNumber;
    return stateOf(u).state === "running" && (theirs === undefined
      || jobNumber === undefined || theirs === jobNumber);
  });
}

export type QueuedFinishOptions = { pollMs?: number; waitMs?: number };

/** `FinishJobs` over the queue. `push` is the host's one door for
 * work; `now` is its clock. */
export function queuedFinishJobs(db: SqlRunner,
  push: (w: NewWork) => Promise<{ unit: Unit }>, now: () => number,
  o: QueuedFinishOptions = {}): FinishJobs {
  return {
    byKey: async (c, piece, key, scope) => {
      const u = await unitByKey(db, c, keyOf(scope, piece, key));
      if (u) return jobOf(u);
      const bare = await unitByKey(db, c, bareKeyOf(piece, key));
      return bare && scopeOf(bare) === scope ? jobOf(bare) : null;
    },
    byId: async (c, id) => {
      const [u] = await unitsByPayload(db, c, FINISH_KIND, ["job", "id"],
        id);
      return u ? jobOf(u) : null;
    },
    start: async (job, _work, again) => {
      await push({ client: job.client, kind: FINISH_KIND,
        key: keyOf(job.scope!, job.piece, job.key), payload: again });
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
