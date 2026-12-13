// A unit held for payment goes by itself once the month is paid
// (LEDGER 4ez, step 11): each pass asks the gate again for the held
// units and lets go those it now answers yes for.
import { releaseHeld } from "./lease";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { unitOf, type Clock, type Unit } from "./types";

/** The held reason of a unit the payment gate stopped. */
export const PAYMENT_HELD = "payment:";

/** Lets go the units held for payment that the gate now accepts, one
 * answer for each client. Says how many were let go. */
export async function releasePaidHeld(db: SqlRunner, now: Clock,
  may: (u: Unit) => Promise<{ ok: boolean }>): Promise<number> {
  const held = await db.query("select * from queue_units where state = "
    + "'held' and held_reason like $1 order by seq", [`${PAYMENT_HELD}%`]);
  const answers = new Map<string, boolean>();
  let n = 0;
  for (const row of held.rows) {
    const u: Unit = unitOf(row);
    if (!answers.has(u.client)) {
      answers.set(u.client, (await may(u)).ok);
    }
    if (answers.get(u.client) && await releaseHeld(db, now, u.id)) n += 1;
  }
  return n;
}
