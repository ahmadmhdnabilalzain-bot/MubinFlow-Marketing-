// The answer to the go-live test request: is this handler able to take a
// real enquiry and keep the Privacy page's word? Reads only.
import { RETRY_EVERY_MS } from "../hold";
import { FORM_SERVER, type Readiness } from "../form-server";
import type { D1 } from "../d1-count";

/** The scheduled run's job name in the `beat` table. */
export const HELD_JOB = "held";
/** One missed run is tolerated, two are not. */
const STALE_MS = 2 * RETRY_EVERY_MS;

/** Marks that the scheduled run happened; no visitor data. */
export async function beat(db: D1, now: number): Promise<void> {
  await db.prepare("INSERT INTO beat (job, at) VALUES (?, ?) ON CONFLICT "
    + "(job) DO UPDATE SET at = excluded.at").bind(HELD_JOB, now).run();
}

async function stored(db: D1, now: number): Promise<string[]> {
  try {
    await db.prepare("SELECT id FROM held LIMIT ?").bind(1).all();
    const r = await db.prepare("SELECT at FROM beat WHERE job = ?")
      .bind(HELD_JOB).all();
    const at = (r.results[0] as { at: number } | undefined)?.at;
    return at !== undefined && now - at <= STALE_MS ? []
      : ["schedule (the hourly run has not happened)"];
  } catch { return ["storage (the database or its tables)"]; }
}

/** `doors`: whether a live send has its limit, mail and settings. */
export async function readiness(db: D1, doors: boolean, now: number):
  Promise<Readiness> {
  const missing = [...(doors ? []
    : ["settings (live stage, rate limit, mail and inbox)"]),
  ...await stored(db, now)];
  return { handler: FORM_SERVER, ready: missing.length === 0, missing };
}
