// A site's busy day (form-receiver.ts). No enquiry that passed the
// checks is lost and the visitor is thanked as usual; past the ceiling
// none is mailed on its own: they are kept and go to the client in one
// digest an hour, and our team is told to look whether it is an attack.
// Only the hard ceiling refuses, and that is told to the team too.
import { createHash } from "node:crypto";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { clientLine } from "../../../org/client-arabic/lines";
import { pgRecords } from "./kv";
import { TEAM_QUEUE } from "./team-queue";

/** Enquiries a site is mailed one by one. */
export const SITE_HOUR = 30;
export const SITE_DAY = 100;
/** Past this the database itself is at risk: refused, not kept. */
export const SITE_HARD = 2000;

const HELD = "form-over";
const RATE = "form-rate";

export type Keeping = { db: SqlRunner;
  time: { iso(): string; ms(): number } };
export type Enquiry = { client: string; to: string; subject: string;
  en: string; reason: "enquiry" };

/** Counted in the database, so every process and a restart agree. */
async function bump(h: Keeping, key: string): Promise<number> {
  const r = await h.db.query("insert into host_kv values ($1, $2, '1', $3) "
    + "on conflict (area, key) do update set value = "
    + "(host_kv.value::int + 1)::text returning value",
  [RATE, key, h.time.iso()]);
  return Number(r.rows[0]?.value);
}

/** One matter a day for each site and each thing to say. */
async function tellTeam(h: Keeping, client: string, mark: string,
  reason: string): Promise<void> {
  await pgRecords(h.db, h.time.iso).putIfAbsent(TEAM_QUEUE,
    `${client}/form-flood/${mark}`, { client, kind: "form-flood",
      status: "open", reasons: [reason], at: h.time.iso() });
}

const put = (h: Keeping, area: string, key: string, row: object) =>
  h.db.query("insert into host_kv values ($1, $2, $3, $4) on conflict "
    + "(area, key) do nothing",
  [area, key, JSON.stringify(row), h.time.iso()]);

/** Already kept or mailed: a resend is not a second enquiry. */
async function known(h: Keeping, key: string, id: string) {
  const r = await h.db.query("select 1 from host_kv where (area in "
    + "('outbox', 'mail-done') and key = $1) or (area = $2 and key like "
    + "$3)", [key, HELD, `%/${id}`]);
  return r.rows.length > 0;
}

/** Takes one enquiry that passed the checks; false when refused. */
export async function keep(h: Keeping, site: string, id: string,
  row: Enquiry): Promise<boolean> {
  const key = `form/${site}/${id}`;
  if (await known(h, key, id)) return true;
  const at = h.time.iso(), day = at.slice(0, 10), hour = at.slice(0, 13);
  const today = await bump(h, `${site}/${day}`);
  if (today > SITE_HARD) {
    await tellTeam(h, row.client, `${site}/${day}/refusing`, `The form of `
      + `${site} passed ${SITE_HARD} enquiries today and is refusing more.`);
    return false;
  }
  const thisHour = await bump(h, `${site}/${hour}`);
  if (thisHour <= SITE_HOUR && today <= SITE_DAY) {
    await put(h, "outbox", key, row);
    return true;
  }
  await put(h, HELD, `${site}/${hour}/${id}`, row);
  await tellTeam(h, row.client, `${site}/${day}`, `The form of ${site} `
    + "is far busier than usual: enquiries go in an hourly digest. "
    + "Look whether it is an attack.");
  return true;
}

type Kept = { key: string; row: Enquiry };

/** The held rows of each site and finished hour. */
async function finishedHours(h: Keeping): Promise<Map<string, Kept[]>> {
  const rows = (await h.db.query("select key, value from host_kv where "
    + "area = $1 order by key", [HELD])).rows;
  const hours = new Map<string, Kept[]>();
  const now = h.time.iso().slice(0, 13);
  for (const r of rows) {
    const [site, hour] = String(r.key).split("/");
    if (hour! >= now) continue;
    const of = `${site}/${hour}`;
    const list = hours.get(of) ?? [];
    list.push({ key: String(r.key),
      row: JSON.parse(String(r.value)) as Enquiry });
    hours.set(of, list);
  }
  return hours;
}

/** One message for the held enquiries of a site and a finished hour. */
export async function digestForms(h: Keeping): Promise<number> {
  const hours = await finishedHours(h);
  for (const [of, held] of hours) {
    const [site] = of.split("/");
    const keys = held.map((x) => x.key);
    const mark = createHash("sha256").update(keys.join()).digest("hex")
      .slice(0, 12);
    const head = clientLine("site-forms.digest", { count: held.length }).en;
    // queued first, then cleared: a stop between the two repeats nothing
    await put(h, "outbox", `form/${site}/digest-${mark}`, {
      ...held[0]!.row, subject: head,
      en: [head, ...held.map((x) => x.row.en)].join("\n\n----\n\n") });
    const marks = keys.map((_, i) => `$${i + 2}`).join(", ");
    await h.db.query("delete from host_kv where area = $1 and key in "
      + `(${marks})`, [HELD, ...keys]);
  }
  return hours.size;
}

/** Counts older than two days say nothing any more. */
export async function forgetCounts(h: Keeping): Promise<void> {
  await h.db.query("delete from host_kv where area = $1 and updated_at < $2",
    [RATE, new Date(h.time.ms() - 2 * 86_400_000).toISOString()]);
}
