// The pacing watch's write side (owner rule 4wk): a figure behind its
// pace adds a corrective step to the client's plan, once, and the
// client is told in plain words; the weekly message repeats the steps
// of the week in the engine's words. The steps are kept in the
// service's own records under `pacing-step`.
import type { PeriodPacingRecord } from "@payroll/engine/marketing";
import { marketingWeeklyPacingText } from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";

export const PACING = "pacing-step";
const keyOf = (client: string, r: PeriodPacingRecord) =>
  `${client}/${r.periodStart}/${r.platform}/${r.figure}`;

/** Records each step once and tells the client once. Returns how many
 * steps were new. */
export async function recordPacing(e: JobEnv, client: string,
  records: readonly PeriodPacingRecord[], at: string): Promise<number> {
  let n = 0;
  for (const r of records) {
    const k = keyOf(client, r);
    if (await e.records.get(PACING, k) !== undefined) continue;
    // Arabic is held (4wa): the English line stands in both fields.
    await queueClientMessage(e, { client, key: `pacing/${k.slice(
      client.length + 1)}`, kind: "pacing", at, en: r.clientWords,
    ar: r.clientWords });
    // kept once told, so a failed message is said on the next pass
    await e.records.put(PACING, k, r);
    n += 1;
  }
  return n;
}

/** The weekly message: the steps raised in the past seven days, in the
 * engine's words; nothing is queued in a week with none. */
export async function weeklyPacing(e: JobEnv, client: string,
  week: string, at: string): Promise<boolean> {
  const from = new Date(Date.parse(at) - 7 * 86_400_000).toISOString()
    .slice(0, 10);
  const all = await e.records.list<PeriodPacingRecord>(PACING,
    `${client}/`);
  const recent = all.map((x) => x.value).filter((r) => r.raisedOn >= from);
  if (recent.length === 0) return false;
  const text = marketingWeeklyPacingText(recent);
  return queueClientMessage(e, { client, key: `pacing/week/${week}`,
    kind: "pacing-week", at, en: text, ar: text });
}
