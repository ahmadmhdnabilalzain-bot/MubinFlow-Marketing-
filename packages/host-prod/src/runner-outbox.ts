// The send channel of the production runner: the client's e-mail waits
// in the database's outbox (one row for each message id: a second send of
// one id is the same row), where the mail sender takes it; nothing is
// mailed from here. In the quiet hours of the Gulf (22:00 to 08:00) only
// the news that a site is live is handed on; the rest stays queued for
// the morning, and the push that goes with it waits with it.
import type { MarketingSendChannel } from "@payroll/marketing/marketing";
import { quietAt } from "@payroll/marketing-notify";
import type { SqlRunner } from "@payroll/marketing-host-pg";

export function outboxChannel(db: SqlRunner, nowMs: () => number):
MarketingSendChannel {
  return { async send(m) {
    if (quietAt(new Date(nowMs())) && m.reason !== "site-live") {
      return { ok: false, message: "quiet hours: held for the morning" };
    }
    await db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
      + "conflict (area, key) do nothing", [m.id, JSON.stringify({
      client: m.client, to: m.to, subject: m.subject, en: m.en, ar: m.ar,
      reason: m.reason ?? "" }), new Date(nowMs()).toISOString()]);
    return { ok: true };
  } };
}

/** A mail to our own team, never to a client: it does not wait for the
 * morning. The same id queues once. */
export async function queueTeamAlert(db: SqlRunner, m: { id: string;
  to: string; subject: string; text: string }, at: string): Promise<void> {
  await db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
    + "conflict (area, key) do nothing", [m.id, JSON.stringify({
    to: m.to, subject: m.subject, en: m.text, reason: "team-alert" }), at]);
}
