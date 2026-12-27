// A unit that failed for good is told to its handler and to the team.
// "Told" is written only after the telling took: the one that failed is
// told again at a later sweep, and its end stays untold until both have.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { ExecDeps } from "./execute";
import type { Unit } from "./types";

const loud = (u: Unit, who: string, e: unknown) => console.error(
  `[queue] unit ${u.id} (${u.kind}) failed and ${who} could not be told: ${
    e instanceof Error ? e.message : String(e)}; trying again`);

async function flags(db: SqlRunner, id: string) {
  const r = await db.query("select handler_took, alerted from queue_units "
    + "where id = $1", [id]);
  return { took: r.rows[0]?.handler_took === true,
    alerted: r.rows[0]?.alerted === true };
}

/** An end that no handler here is for, or that its handler could not
 * take, is left for a later claim. */
async function toHandler(d: ExecDeps, u: Unit, cause: string) {
  const h = d.handlers[u.kind];
  if (!h) return false;
  try { await h.gaveUp?.(u, cause); } catch (e) {
    loud(u, "its handler", e);
    return false;
  }
  await d.db.query("update queue_units set handler_took = true where "
    + "id = $1", [u.id]);
  return true;
}

/** The team's item is filed before it is counted filed; one that could
 * not be is due again at the very next sweep. */
async function toTeam(d: ExecDeps, u: Unit, cause: string) {
  try { await d.onStopped?.(u, cause); } catch (e) {
    loud(u, "the team", e);
    await d.db.query("update queue_units set untold_next_ms = 0 where "
      + "id = $1", [u.id]);
    return false;
  }
  await d.db.query("update queue_units set alerted = true where id = $1",
    [u.id]);
  return true;
}

export async function tell(d: ExecDeps, u: Unit, cause: string) {
  try {
    const had = await flags(d.db, u.id);
    const took = had.took || await toHandler(d, u, cause);
    const alerted = had.alerted || await toTeam(d, u, cause);
    if (took && alerted) {
      await d.db.query("update queue_units set untold_cause = null where "
        + "id = $1", [u.id]);
    }
  } catch (e) {
    // the end stays untold: a later claim tells it
    loud(u, "anyone", e);
  }
}
