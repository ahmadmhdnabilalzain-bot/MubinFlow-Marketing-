// The day's budget of a client, as the host keeps it. A unit that
// would pass it is never a failed run: it waits, held for the operator
// (the unit says `budget: ...`), the task it belongs to stays as it
// was, and an alert is raised once (health reads such a client as at
// its whole budget). The operator's release, a raised budget or the
// next Gulf day lets it run: `releaseBudgetHeld` does the last two on
// every pass of the clock.
import {
  gulfDay, releaseHeld, spendOf, type Unit,
} from "@payroll/marketing-queue";
import { unitOf } from "@payroll/marketing-queue";
import type { ProdHost } from "./build";

/** What of today's budget a client may still reserve. */
export async function budgetLeft(h: Pick<ProdHost, "db" | "config" | "time">,
  client: string, now = h.time.ms()): Promise<number> {
  const s = await spendOf(h.db, client, gulfDay(now),
    h.config.queue.dailyBudgetMicros);
  return s.budget - s.reserved - s.spent;
}

/** The reason a walk waits, or null when a run fits. */
export async function budgetWait(h: Pick<ProdHost, "db" | "config" | "time">,
  client: string, now = h.time.ms()): Promise<string | null> {
  const left = await budgetLeft(h, client, now);
  return left >= h.config.queue.runCeilingMicros ? null
    : "waiting-for-operator: the client's budget for the day is spent; "
      + "the operator's release, a raised budget or the next day lets "
      + "its runs go";
}

/** Lets go the units held for a budget that now has room: as many as
 * fit, for each client. Says how many. */
export async function releaseBudgetHeld(
  h: Pick<ProdHost, "db" | "config" | "time">,
  now = h.time.ms()): Promise<number> {
  const held = await h.db.query("select * from queue_units where state "
    + "= 'held' and held_reason like 'budget:%' order by seq");
  const room = new Map<string, number>();
  let n = 0;
  for (const row of held.rows) {
    const u: Unit = unitOf(row);
    if (!room.has(u.client)) room.set(u.client, Math.floor(
      await budgetLeft(h, u.client, now)
      / h.config.queue.runCeilingMicros));
    if (room.get(u.client)! < 1) continue;
    if (await releaseHeld(h.db, () => now, u.id)) {
      room.set(u.client, room.get(u.client)! - 1);
      n += 1;
    }
  }
  return n;
}
