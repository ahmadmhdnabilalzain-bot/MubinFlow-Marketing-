// A paid order that could not be opened stays open: it is queued again,
// after a longer wait each time, up to once a day, and our team is told
// once that it still fails.
import type { ProdHost } from "./build";
import { tellOnce } from "./build-record";
import { queueTeamAlert } from "./runner-outbox";

const MIN = 60_000;
const WAITS = [5, 15, 60, 240, 1440];
/** The try after which our team hears of it: some five hours in. */
const TELL_AFTER = 4;

async function tell(h: ProdHost, client: string, order: string,
  line: string): Promise<void> {
  const mark = `open:${client}:${order}`;
  await tellOnce(h, client, mark,
    ["order-not-opened", order.toLowerCase()], line);
  const to = process.env["MARKETING_OPERATIONS_EMAIL"];
  if (to) {
    await queueTeamAlert(h.db, { id: mark, to,
      subject: "A paid order is not opened", text: line }, h.time.iso());
  }
}

/** Queues the next try and says when, for the unit's record. */
export async function openLater(h: ProdHost, client: string,
  order: string, why: string): Promise<string> {
  const r = await h.db.query("insert into host_kv values "
    + "('order-open-try', $1, '1', $2) on conflict (area, key) do update "
    + "set value = (host_kv.value::int + 1)::text, updated_at = "
    + "excluded.updated_at returning value", [`${client}/${order}`,
    h.time.iso()]);
  const n = Number(r.rows[0]!.value);
  const wait = WAITS[Math.min(n, WAITS.length) - 1]!;
  await h.queue.enqueue({ client, kind: "website-order-start",
    key: `order:${order}:try:${n}`, payload: { order },
    notBeforeMs: h.time.ms() + wait * MIN });
  if (n >= TELL_AFTER) {
    await tell(h, client, order, `paid order still not opened after ${n} `
      + `tries: client ${client}, order ${order}: ${why}`);
  }
  return `tried again in ${wait} minutes`;
}
