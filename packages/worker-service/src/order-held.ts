// A step whose run ended held: the account manager is told by one alarm a
// held row and the order rests. No retry and no time starts it again: only
// the answers to those alarms do, each once.
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";
import type { OrderKind, OrderRecord } from "./order-kind";
import type { JobResult } from "./types";

type HeldResult = Extract<JobResult, { code: "held" }>;

/** Raises one alarm a held row and notes them on the order's record. */
export async function holdRun(e: JobEnv, client: string, order: string,
  rec: OrderRecord, r: HeldResult, at: string): Promise<void> {
  rec.held = [];
  for (const row of r.held) {
    const job = row.order ?? order;
    // the row's own time: an old answer releases no later hold, and the
    // same row read twice raises one alarm
    // the matter is told whole in the figures: too long a name leaves it out
    const whole = `run ${job} ${row.matter} `;
    const name = whole.length + row.at.length <= 80 ? whole : `run ${job} `;
    const old = await e.host.ports.store.get(client, "alarm",
      `talk-held/${name}${row.at}`);
    // a row that outlived its answer is a new hold, never the old one
    const subject = name + (old.ok && old.record.answer ? at : row.at);
    if (!await marketingHeldAlarm(e.host.ports.store, client, subject,
      `job ${job}`, `job ${job}: ${row.why}`, row.at, "run")) {
      throw new Error(`no alarm could be raised on order ${order}`);
    }
    rec.held.push({ alarm: subject, matter: row.matter });
  }
}

/** Releases each matter whose alarm was answered in words, once; true
 * where nothing of the order is still held. */
export async function holdReleased(e: JobEnv, k: OrderKind, client: string,
  order: string, rk: string, rec: OrderRecord): Promise<boolean> {
  for (const h of rec.held ?? []) {
    const got = await e.host.ports.store.get(client, "alarm",
      `talk-held/${h.alarm}`);
    const said = got.ok ? got.record.answer : undefined;
    if (!said) continue;
    await k.ports.release?.(client, order,
      { matter: h.matter, words: said.words, by: said.by });
    rec.held = (rec.held ?? []).filter((x) => x !== h);
    await e.records.put(k.record, rk, rec);
  }
  if ((rec.held ?? []).length > 0) return false;
  delete rec.held;
  await e.records.put(k.record, rk, rec);
  return true;
}
