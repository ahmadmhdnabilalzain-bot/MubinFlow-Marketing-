// The rest of a catalogue the platform keeps refusing: the team has one
// row, and marking it done buys one more try (LEDGER 5ef).
import type { CatalogueRecord } from "./ads-commerce";
import type { JobEnv } from "./jobs";
import { changeMark } from "./stops";
import { clearMatter, spendMark } from "./team-matter";
import { triageKey, triageMatter } from "./triage";

export const CATALOGUES = "ads-commerce";
export const MAX_TRIES = 3;

const jobOf = (order: string) => `ads-commerce:${order}`;

export const clearRow = (e: JobEnv, client: string, order: string) =>
  clearMatter(e, triageKey(client, jobOf(order), "error"));

export const teamRow = (e: JobEnv, client: string, order: string,
  rec: CatalogueRecord) => triageMatter(e, client, { job: jobOf(order),
  slot: "error", lastError: Object.values(rec.held).join("; ") },
rec.stoppedAt ?? "");

/** True while it rests. Something changed: all the tries anew. The row
 * marked done: one more. */
export async function rests(e: JobEnv, client: string, order: string,
  was: CatalogueRecord, at: string): Promise<boolean> {
  if (was.failures < MAX_TRIES) return false;
  const key = `${client}/${order}`, since = was.stoppedAt ?? at;
  const same = await changeMark(e, client) === was.mark;
  const done = same && await spendMark(e,
    triageKey(client, jobOf(order), "error"), at);
  if (same && !done) {
    const kept = { ...was, stoppedAt: since };
    if (!was.stoppedAt) await e.records.put(CATALOGUES, key, kept);
    await teamRow(e, client, order, kept);
    return true;
  }
  await e.records.put(CATALOGUES, key,
    { ...was, failures: done ? MAX_TRIES - 1 : 0 });
  return false;
}
