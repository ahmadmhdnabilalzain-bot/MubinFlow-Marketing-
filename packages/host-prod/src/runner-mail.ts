// The mail sender of the production runner: it drains the outbox that
// `outboxChannel` fills (host_kv area 'outbox', one row for each message
// id). Each id is sent at most once: an attempt is claimed by one
// conditional insert (area 'mail-try', key `<id>/<n>`), so of two senders
// reading one row only one sends it; the result is written on that row,
// and a sent or given-up id gets a mark in area 'mail-done'. A failed
// attempt is tried again after 5, 10, 20 and 40 minutes, five in all,
// then the id is marked failed and the host's report says so. A claim
// left with no result for 30 minutes (the sender died) is not tried
// again, since the mail may have gone: it is marked failed, outcome
// unknown. Quiet hours (22:00 to 08:00 in the Gulf) hold all but a
// site going live and an alert to our own team. The address is never written
// to a log, only its hash.
import { apart } from "./each-record";
import { createHash } from "node:crypto";
import { quietAt } from "@payroll/marketing-notify";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { MailTransport } from "./mail-transport";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export const MAX_TRIES = 5;
const MIN = 60_000, STALE_MS = 30 * MIN;
const BACKOFF = [5 * MIN, 10 * MIN, 20 * MIN, 40 * MIN];
const LIMIT = 50;

type Row = { client?: string; to: string; subject: string; en: string;
  ar?: string; reason?: string };
type Try = { id: string; attempt: number; toHash: string; at: string;
  result: "claimed" | "sent" | "failed"; providerId?: string;
  error?: string; nextAt?: string };
export type DrainOut = { sent: number; failedTry: number; gaveUp: number;
  held: number; busy: number; queued: number; failed: number };

export const hashOf = (to: string) => createHash("sha256")
  .update(to.trim().toLowerCase()).digest("hex").slice(0, 16);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

/** The plain body of a row: English, then Arabic when there is one. The
 * words themselves are the sender's of the row; none are made here. */
export function bodyOf(r: Row) {
  const ar = r.ar?.trim() ?? "";
  const para = (t: string, dir: string) => `<p dir="${dir}">${esc(t)
    .replace(/\n/g, "<br>")}</p>`;
  return { text: ar ? `${r.en}\n\n${ar}` : r.en,
    html: para(r.en, "ltr") + (ar ? para(ar, "rtl") : "") };
}

const parse = <T>(v: unknown): T => JSON.parse(String(v)) as T;

async function triesOf(db: SqlRunner, id: string): Promise<Try[]> {
  const p = `${id}/`;
  const r = await db.query("select value from host_kv where area = "
    + "'mail-try' and left(key, $2) = $1", [p, p.length]);
  // an id may hold a slash (`o1`, `o1/nudge-1`): the record names its own
  return r.rows.map((x) => parse<Try>(x.value)).filter((x) => x.id === id)
    .sort((a, b) => a.attempt - b.attempt);
}

const NOTE = "note/";

/** Closes an id. A worker note that has gone is recorded as sent first:
 * only then does the client's answer time run. */
async function mark(db: SqlRunner, id: string, v: string, at: string) {
  if (v === "sent" && id.startsWith(NOTE)) {
    await pgRecords(db, () => at).put("client-message-sent",
      id.slice(NOTE.length), { at });
  }
  await db.query("insert into host_kv values ('mail-done', $1, $2, $3) "
    + "on conflict (area, key) do nothing", [id, v, at]);
}

/** How many are queued, sent and failed (for the report). */
export async function mailCounts(db: SqlRunner) {
  const q = await db.query("select count(*) as n from host_kv o where "
    + "o.area = 'outbox' and not exists (select 1 from host_kv d where "
    + "d.area = 'mail-done' and d.key = o.key)");
  const d = await db.query("select value, count(*) as n from host_kv "
    + "where area = 'mail-done' group by value");
  const of = (v: string) => Number(d.rows.find((x) => x.value === v)?.n
    ?? 0);
  return { queued: Number(q.rows[0]?.n ?? 0), sent: of("sent"),
    failed: of("failed") };
}

async function one(h: ProdHost, t: MailTransport, id: string, row: Row,
  out: DrainOut): Promise<void> {
  const now = h.time.ms(), at = h.time.iso(), db = h.db;
  const urgent = row.reason === "site-live" || row.reason === "team-alert"
    || row.reason === "visitor-reply";
  if (quietAt(new Date(now)) && !urgent) {
    out.held += 1; return;
  }
  const tries = await triesOf(db, id), last = tries[tries.length - 1];
  if (tries.some((x) => x.result === "sent")) {
    await mark(db, id, "sent", at); return;
  }
  if (last?.result === "claimed") {
    if (now - Date.parse(last.at) < STALE_MS) { out.busy += 1; return; }
    await db.query("update host_kv set value = $3, updated_at = $4 where "
      + "area = 'mail-try' and key = $1 and value = $2",
    [`${id}/${last.attempt}`, JSON.stringify(last), JSON.stringify({
      ...last, result: "failed", error: "outcome unknown: not tried "
        + "again, so as never to send twice" }), at]);
    await mark(db, id, "failed", at); out.gaveUp += 1; return;
  }
  if (last && now < Date.parse(last.nextAt ?? last.at)) {
    out.busy += 1; return;
  }
  const n = tries.length + 1;
  if (n > MAX_TRIES) { await mark(db, id, "failed", at);
    out.gaveUp += 1; return; }
  const rec: Try = { id, attempt: n, toHash: hashOf(row.to), at,
    result: "claimed" };
  const won = await db.query("insert into host_kv values ('mail-try', $1, "
    + "$2, $3) on conflict (area, key) do nothing returning key",
  [`${id}/${n}`, JSON.stringify(rec), at]);
  if (won.rows.length === 0) { out.busy += 1; return; }
  const sent = await t.send({ id, to: row.to, subject: row.subject,
    ...bodyOf(row) }).catch((x) => ({ ok: false as const,
    error: String((x as Error)?.message ?? x) }));
  const res: Try = sent.ok ? { ...rec, result: "sent",
    providerId: sent.providerId } : { ...rec, result: "failed",
    error: sent.error, ...(n < MAX_TRIES ? { nextAt: new Date(
      now + (BACKOFF[n - 1] ?? 40 * MIN)).toISOString() } : {}) };
  await db.query("update host_kv set value = $3, updated_at = $4 where "
    + "area = 'mail-try' and key = $1 and value = $2",
  [`${id}/${n}`, JSON.stringify(rec), JSON.stringify(res), at]);
  if (sent.ok) { await mark(db, id, "sent", at); out.sent += 1; return; }
  out.failedTry += 1;
  if (n >= MAX_TRIES) { await mark(db, id, "failed", at); out.gaveUp += 1; }
}

/** One pass over the outbox with a transport (never without one: with
 * none the rows stay queued and `reportMail` says so). */
export async function drainOutbox(h: ProdHost, t: MailTransport):
Promise<DrainOut> {
  const out: DrainOut = { sent: 0, failedTry: 0, gaveUp: 0, held: 0,
    busy: 0, queued: 0, failed: 0 };
  const rows = await h.db.query("select o.key, o.value from host_kv o "
    + "where o.area = 'outbox' and not exists (select 1 from host_kv d "
    + "where d.area = 'mail-done' and d.key = o.key) order by "
    + "o.updated_at, o.key");
  // held and waiting rows take no place: the limit is on attempts
  for (const r of rows.rows) {
    if (out.sent + out.failedTry >= LIMIT) break;
    const id = String(r.key);
    const client = /"client"\s*:\s*"([^"]+)"/.exec(String(r.value))?.[1];
    await apart(h, client, { kind: "mail", id }, () =>
      one(h, t, id, parse<Row>(r.value), out));
  }
  const c = await mailCounts(h.db);
  out.queued = c.queued; out.failed = c.failed;
  return out;
}

/** Puts the state of mail into the host's report, in plain words. */
export async function reportMail(h: ProdHost, t: MailTransport | null,
  why: string): Promise<void> {
  const c = await mailCounts(h.db);
  if (!t) {
    h.setPart("mail", "not-connected", `mail not sent: no provider `
      + `configured (${why}); ${c.queued} queued`);
  } else if (c.failed > 0) {
    h.setPart("mail", "not-connected", `mail failed: ${c.failed} message`
      + `${c.failed === 1 ? "" : "s"} not sent after ${MAX_TRIES} tries `
      + `(see area mail-try); ${c.queued} queued, ${c.sent} sent`);
  } else {
    h.setPart("mail", "on", `mail goes through ${t.name}; ${c.queued} `
      + `queued, ${c.sent} sent`);
  }
}
