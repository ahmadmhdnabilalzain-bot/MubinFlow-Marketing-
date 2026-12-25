// A site's busy day (form-receiver.ts). No enquiry that passed the
// checks is lost and the visitor is thanked as usual; past the ceiling
// none is mailed on its own: they are kept for the hourly digest
// (form-digest.ts) and our team is told to look whether it is an attack.
// One source has its own share of a day, so it never reaches the site's
// hard ceiling alone. Days are UAE days.
import { createHash } from "node:crypto";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import {
  enquiryQueued, queueEnquiry, type Enquiry,
} from "./runner-outbox";
import { TEAM_QUEUE } from "./team-queue";

/** What one address, or one IPv6 /64, may send one site in a day. */
export const SENDER_DAY = 50;
/** Enquiries a site is mailed one by one. */
export const SITE_HOUR = 30;
export const SITE_DAY = 100;
/** Past this the database itself is at risk: refused, not kept. */
export const SITE_HARD = 2000;

export const HELD = "form-over";
export const RATE = "form-rate";
export const SEEN = "form-seen";
/** An address the client named for enquiries, as `client/address`. */
export const NAMED = "form-named";

export type Keeping = { db: SqlRunner;
  time: { iso(): string; ms(): number };
  /** The client's address now; the host's accounts when not given. */
  emailOf?: (client: string) => Promise<string | null>;
  ports?: ProdHost["ports"] };

export const uaeDay = (ms: number): string =>
  new Date(ms + 4 * 3_600_000).toISOString().slice(0, 10);

/** The address the client named for enquiries, as filed; else the
 * client's address as it is now, else the one on the form. */
export async function addressOf(h: Keeping, client: string,
  filed: string): Promise<string> {
  try {
    const named = await h.db.query("select 1 from host_kv where area = $1 "
      + "and key = $2", [NAMED, `${client}/${filed}`]);
    if (named.rows.length) return filed;
    if (h.emailOf) return await h.emailOf(client) ?? filed;
    const a = await h.ports?.store.get(client, "signup-account", client);
    return a?.ok ? a.record.email : filed;
  } catch { return filed; }
}

/** Counted in the database, so every process and a restart agree. */
export async function bump(h: Keeping, key: string): Promise<number> {
  const r = await h.db.query("insert into host_kv values ($1, $2, '1', $3) "
    + "on conflict (area, key) do update set value = "
    + "(host_kv.value::int + 1)::text returning value",
  [RATE, key, h.time.iso()]);
  return Number(r.rows[0]?.value);
}

/** One matter a day for each site and thing to say. Never fails the
 * caller: the visitor's enquiry is already kept. */
export async function tellTeam(h: Keeping, client: string, kind: string,
  mark: string, reason: string): Promise<void> {
  try {
    await pgRecords(h.db, h.time.iso).putIfAbsent(TEAM_QUEUE,
      `${client}/${kind}/${mark}`, { client, kind, status: "open",
        reasons: [reason], at: h.time.iso() });
  } catch { console.error(`the team could not be told: ${kind} ${mark}`); }
}

const insert = (h: Keeping, area: string, key: string, value: string) =>
  h.db.query("insert into host_kv values ($1, $2, $3, $4) on conflict "
    + "(area, key) do nothing", [area, key, value, h.time.iso()]);

/** Already kept or mailed: a resend is not a second enquiry. */
async function known(h: Keeping, key: string, mark: string) {
  if (await enquiryQueued(h.db, key)) return true;
  const r = await h.db.query("select 1 from host_kv where area = $1 and "
    + "key = $2", [SEEN, mark]);
  return r.rows.length > 0;
}

/** Stores the enquiry: queued on its own, or held for the digest. */
async function store(h: Keeping, site: string, id: string, row: Enquiry,
  today: number): Promise<void> {
  const at = h.time.iso(), hour = at.slice(0, 13);
  const thisHour = await bump(h, `${site}/${hour}`);
  if (thisHour <= SITE_HOUR && today <= SITE_DAY) {
    return queueEnquiry(h.db, `form/${site}/${id}`, row, at);
  }
  await insert(h, HELD, `${site}/${hour}/${id}`, JSON.stringify(row));
  await tellTeam(h, row.client, "form-flood", `${site}/${uaeDay(h.time.ms())}`,
    `The form of ${site} is far busier than usual: enquiries go in an `
    + "hourly digest. Look whether it is an attack.");
}

/** Takes one enquiry that passed the checks; false when refused. */
export async function keep(h: Keeping, site: string, id: string,
  source: string, row: Enquiry): Promise<boolean> {
  const mark = `${site}/${id}`;
  if (await known(h, `form/${mark}`, mark)) return true;
  const day = uaeDay(h.time.ms());
  const who = createHash("sha256").update(`${site} ${day} ${source}`)
    .digest("hex").slice(0, 24);
  if (await bump(h, `${site}/${day}/from/${who}`) > SENDER_DAY) return false;
  const today = await bump(h, `${site}/${day}`);
  if (today > SITE_HARD) {
    await tellTeam(h, row.client, "form-flood", `${site}/${day}/refusing`,
      `The form of ${site} passed ${SITE_HARD} enquiries today and is `
      + "refusing more.");
    return false;
  }
  await store(h, site, id, row, today);
  // the mark outlives the row, so a resend after a digest is known
  await insert(h, SEEN, mark, "1").catch(() =>
    console.error("a form mark was not kept"));
  return true;
}

/** Counts older than two days and marks older than 30 say nothing. */
export async function forgetCounts(h: Keeping): Promise<void> {
  for (const [area, days] of [[RATE, 2], [SEEN, 30]] as const) {
    await h.db.query("delete from host_kv where area = $1 and "
      + "updated_at < $2",
    [area, new Date(h.time.ms() - days * 86_400_000).toISOString()]);
  }
}
