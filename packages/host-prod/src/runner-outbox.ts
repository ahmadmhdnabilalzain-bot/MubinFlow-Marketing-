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

/** A visitor's enquiry for one client, to that client's own address. */
export type Enquiry = { client: string; to: string; subject: string;
  en: string; reason: "enquiry" };

/** Queues an enquiry (or a digest of them) at any hour; one id once. */
export async function queueEnquiry(db: SqlRunner, key: string,
  row: Enquiry, at: string): Promise<void> {
  await db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
    + "conflict (area, key) do nothing", [key, JSON.stringify(row), at]);
}

/** Whether the enquiry is queued or was mailed already. */
export async function enquiryQueued(db: SqlRunner, key: string):
  Promise<boolean> {
  const r = await db.query("select 1 from host_kv where area in "
    + "('outbox', 'mail-done') and key = $1", [key]);
  return r.rows.length > 0;
}

/** The enquiries the sender is through with: mailed, or given up
 * before `before`. */
export async function endedEnquiries(db: SqlRunner, before: string):
  Promise<{ key: string; sent: boolean }[]> {
  const r = await db.query("select o.key, d.value from host_kv o join "
    + "host_kv d on d.area = 'mail-done' and d.key = o.key where o.area = "
    + "'outbox' and starts_with(o.key, 'form/') and (d.value = 'sent' or "
    + "d.updated_at < $1)", [before]);
  return r.rows.map((x) => ({ key: String(x.key),
    sent: x.value === "sent" }));
}

/** Removes the copy of a mailed enquiry. */
export async function dropEnquiry(db: SqlRunner, key: string) {
  await db.query("delete from host_kv where area = 'outbox' and key = $1",
    [key]);
}

/** Gives an enquiry that was given up another round of tries. */
export async function retryEnquiry(db: SqlRunner, key: string) {
  await db.query("delete from host_kv where (area = 'mail-done' and "
    + "key = $1) or (area = 'mail-try' and starts_with(key, $2))",
  [key, `${key}/`]);
}

/** The queued enquiry itself. */
export async function enquiryRow(db: SqlRunner, key: string):
  Promise<Enquiry | null> {
  const r = await db.query("select value from host_kv where area = "
    + "'outbox' and key = $1", [key]);
  return r.rows[0] ? JSON.parse(String(r.rows[0].value)) as Enquiry : null;
}

/** Whether a try of it ended unknown: it may have gone. */
export async function enquiryUncertain(db: SqlRunner, key: string):
  Promise<boolean> {
  const r = await db.query("select 1 from host_kv where area = 'mail-try' "
    + "and starts_with(key, $1) and value like '%outcome unknown%'",
  [`${key}/`]);
  return r.rows.length > 0;
}

/** Points a queued enquiry at the client's address as it is now. */
export async function readdressEnquiry(db: SqlRunner, key: string,
  to: string): Promise<void> {
  const row = await enquiryRow(db, key);
  if (!row || row.to === to) return;
  await db.query("update host_kv set value = $2 where area = 'outbox' and "
    + "key = $1", [key, JSON.stringify({ ...row, to })]);
}

/** Old send marks of enquiries whose copy is gone. */
export async function forgetSendMarks(db: SqlRunner, before: string) {
  await db.query("delete from host_kv m where m.area in ('mail-done', "
    + "'mail-try') and starts_with(m.key, 'form/') and m.updated_at < $1 "
    + "and not exists (select 1 from host_kv o where o.area = 'outbox' and "
    + "(m.key = o.key or starts_with(m.key, o.key || '/')))", [before]);
}

/** The service mail of an order or a booking, to its one address; the
 * same id queues once. */
export async function queueServiceMail(db: SqlRunner, id: string,
  row: { client: string; to: string; subject: string; en: string;
    ar: string; reason: "visitor-reply" | "commerce-news" },
  at: string): Promise<void> {
  await db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
    + "conflict (area, key) do nothing", [id, JSON.stringify(row), at]);
}

/** How many rows were queued for one address after `since`. */
export async function mailsSince(db: SqlRunner, to: string,
  since: string): Promise<number> {
  const r = await db.query("select count(*) as n from host_kv where "
    + "area = 'outbox' and updated_at > $1 and value::json->>'to' = $2",
  [since, to]);
  return Number(r.rows[0]?.n ?? 0);
}
