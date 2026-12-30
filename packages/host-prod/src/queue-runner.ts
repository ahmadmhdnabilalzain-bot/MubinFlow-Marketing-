// The runner port of the host: each run of a seat is a unit on the queue.
import {
  marketingOk, marketingRefuse, type MarketingRunner,
} from "@payroll/marketing/marketing";
import {
  getUnit, unitByKey, type Handler, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { NewWork } from "./queue";

const MIN = 60_000;

/** The runner port of the host: a run is a unit of the kind
 * `agent-run`; this waits for it and hands back the run it made. */
export function queuedRunner(db: SqlRunner,
  push: (w: NewWork) => Promise<{ unit: Unit }>, now: () => number,
  o: { pollMs?: number; waitMs?: number; tools?: symbol;
    background?: boolean;
    /** whether a run is already on record: its unit is then used up */
    kept?: Kept } = {}): MarketingRunner {
  return { run: async (client, { task, tools }) => {
    const run = o.tools ? (tools as unknown as Record<symbol, unknown>)
      ?.[o.tools] : undefined;
    const unit = await place(push, client, task, o.kept, run);
    const until = now() + (o.waitMs ?? 30 * MIN);
    for (;;) {
      const u = await getUnit(db, unit.id);
      const ended = endOf(u);
      if (ended) return ended;
      // the run goes on in the queue; a later pass takes it up
      if (o.background) return marketingRefuse("pending", "the run is "
        + "in the queue");
      if (now() > until) return u && (u.startedMs === null
        || (u.state === "held" && waits(u.heldReason)))
        ? marketingRefuse("not-started", "the run is still waiting in "
          + "the queue")
        : marketingRefuse("unavailable", "the run started and did not "
          + "finish in time");
      await new Promise((r) => setTimeout(r, o.pollMs ?? 250));
    }
  },
  /** What became of the run placed for a task; the unit that `place`
   * would take, found without placing one. */
  collect: async (client, task, since) => {
    let u: Unit | null = null;
    for (let i = 0; ; i++) {
      const found = await unitByKey(db, client, keyOf(task.id, i));
      if (!found) break;
      u = found;
      if (!ended(u) && !await usedUp(client, u, o.kept)) break;
    }
    // asked for one take: a used-up unit answered an earlier one, and
    // so did one that failed before it began. With no take named, the
    // recorded run is what settles the task that still runs
    if (u === null || (since !== undefined
      && (await usedUp(client, u, o.kept)
        || (ended(u) && u.createdMs < Date.parse(since))))) {
      return undefined;
    }
    return endOf(u) ?? marketingRefuse("pending", "the run is in the queue");
  } };
}

/** A unit held for the day's budget or for payment is not failed: it
 * waits, and goes by itself. */
const waits = (reason: string | null): boolean =>
  /^(budget|payment):/.test(reason ?? "");

type Ended = ReturnType<MarketingRunner["run"]> extends Promise<infer A>
  ? A : never;

/** A unit's end as the runner answers it, or nothing while it goes on. */
function endOf(u: Unit | null): Ended | undefined {
  if (u?.state === "done") {
    const run = (u.result as { run?: unknown } | null)?.run;
    return run ? marketingOk({ run: run as never })
      : marketingRefuse("unavailable", "the run left no record");
  }
  if (u && ended(u)) {
    return marketingRefuse("unavailable", `the run did not finish: `
      + `${u.state === "held" ? u.heldReason : u.lastCause}`);
  }
  return undefined;
}

/** Whether a run is on record: the record of a task's run by its id. */
type Kept = (client: string, run: string) => Promise<boolean>;

const keyOf = (task: string, i: number) =>
  i === 0 ? `run:${task}` : `run:${task}:r${i}`;

/** A unit that ended without a run: failed, or held for a reason that
 * does not lift by itself. One held for the budget or for payment is
 * still the task's own. */
const ended = (u: Unit) => u.state === "failed"
  || (u.state === "held" && !waits(u.heldReason));

/** The cause of a unit that stepped aside for an earlier one: no try
 * of its own, so it is not counted among the five. */
const ASIDE = "an earlier unit of this run stands";

/** A finished run already on record is spent: the task, queued again, is
 * asked afresh. One not yet on record is handed back, never bought twice. */
async function usedUp(client: string, u: Unit, kept?: Kept) {
  const id = (u.result as { run?: { id?: string } } | null)?.run?.id;
  return u.state === "done" && id !== undefined
    && (await kept?.(client, id)) === true;
}

/** The unit of a task: a failed, held or used-up one is not reused, a
 * new one takes its place under the next key, so a retry can happen.
 * Five units that did not finish are the end of it. */
async function place(push: (w: NewWork) => Promise<{ unit: Unit }>,
  client: string, task: { id: string }, kept?: Kept,
  run?: unknown): Promise<Unit> {
  for (let i = 0, lost = 0; ; i++) {
    const { unit } = await push({ client, kind: "agent-run",
      payload: { task, ...(run ? { run } : {}) }, key: keyOf(task.id, i) });
    if (ended(unit)) {
      if (unit.lastCause !== ASIDE && ++lost === 5) return unit;
      continue;
    }
    if (!await usedUp(client, unit, kept)) return unit;
  }
}

/** Whether an earlier unit of the same run still stands: going, waiting
 * or done and not yet on record. */
async function shadowed(db: SqlRunner, u: Unit, kept?: Kept) {
  const at = /^run:(.*?):r(\d+)$/.exec(u.uniqueKey ?? "");
  if (!at) return false;
  for (let i = 0; i < Number(at[2]); i++) {
    const first = await unitByKey(db, u.client, keyOf(at[1]!, i));
    if (first && !ended(first)
      && !await usedUp(u.client, first, kept)) return true;
  }
  return false;
}

/** The handler of a run, buying only where no earlier unit of the same
 * run stands: a second one queued beside it ends without a buy. */
export const oneBuy = (h: Handler, db: SqlRunner, kept?: Kept):
Handler => ({ ...h, run: async (u, ctx) =>
  await shadowed(db, u, kept)
    ? { ok: false, cause: ASIDE, retryable: false, costMicros: 0 }
    : h.run(u, ctx) });
