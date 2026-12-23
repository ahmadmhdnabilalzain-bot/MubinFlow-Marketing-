// The notification store in the host's database, so the web app and the
// runner (two processes) see the same devices, bell and held pushes.
// Every record is one row of `host_kv` (areas `notify/...`), so no two
// writers rewrite a shared document, and `once` is one conditional
// insert: the first caller wins, however many processes ask.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import {
  LEASE_MS, type Held, type InboxItem, type Leased, type NotifyStore,
  type Sub,
} from "./store";

const SUBS = "notify/sub", INBOX = "notify/inbox", HELD = "notify/held";
const SEEN = "notify/seen", CLAIM = "notify/claim";

/** Adds a row only if its key is free. */
const addOnce = (db: SqlRunner, now: () => string, area: string,
  key: string, v: unknown) => db.query("insert into host_kv values ($1, "
  + "$2, $3, $4) on conflict (area, key) do nothing returning key",
[area, key, JSON.stringify(v), now()]);

/** Leases each free held row by a write that only one taker wins. */
async function takeHeld(db: SqlRunner, at: number): Promise<Held[]> {
  const out: Held[] = [];
  const all = await db.query("select key, value from host_kv where "
    + "area = $1", [HELD]);
  for (const r of all.rows) {
    const { until, ...h } = JSON.parse(String(r.value)) as Leased;
    if ((until ?? 0) > at) continue;
    const won = await db.query("update host_kv set value = $4 where area "
      + "= $1 and key = $2 and value = $3 returning key", [HELD, r.key,
      r.value, JSON.stringify({ ...h, until: at + LEASE_MS })]);
    if (won.rows.length > 0) out.push(h);
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}

/** Takes a free or run-out claim by a write only one taker wins. */
async function claim(db: SqlRunner, now: () => string, key: string,
  at: number): Promise<boolean> {
  const until = JSON.stringify(at + LEASE_MS);
  if ((await addOnce(db, now, CLAIM, key, at + LEASE_MS)).rows.length > 0) {
    return true;
  }
  const had = await db.query("select value from host_kv where area = $1 "
    + "and key = $2", [CLAIM, key]);
  const old = had.rows[0]?.value;
  if (old === undefined || Number(JSON.parse(String(old))) > at) {
    return false;
  }
  return (await db.query("update host_kv set value = $4 where area = $1 "
    + "and key = $2 and value = $3 returning key", [CLAIM, key, old,
    until])).rows.length > 0;
}

export function pgNotifyStore(db: SqlRunner, now: () => string):
NotifyStore {
  const put = (area: string, key: string, v: unknown) => db.query(
    "insert into host_kv values ($1, $2, $3, $4) on conflict (area, key) "
    + "do update set value = excluded.value, updated_at = "
    + "excluded.updated_at", [area, key, JSON.stringify(v), now()]);
  const rows = async <T>(area: string, prefix: string) => (await db.query(
    "select key, value from host_kv where area = $1 and starts_with(key,"
    + " $2) order by key", [area, prefix])).rows.map((r) => ({
    key: String(r.key), value: JSON.parse(String(r.value)) as T }));
  return {
    async addSub(s) { await put(SUBS, `${s.client}/${s.id}`, s); },
    async removeSub(client, id) {
      const r = await db.query("delete from host_kv where area = $1 and "
        + "key = $2 returning key", [SUBS, `${client}/${id}`]);
      return r.rows.length > 0;
    },
    async subsOf(client) {
      return (await rows<Sub>(SUBS, `${client}/`)).map((r) => r.value);
    },
    async addInbox(i) {
      // rows written before this were keyed by time and id
      const had = await db.query("select key from host_kv where area = $1 "
        + "and starts_with(key, $2) and split_part(key, '/', 3) = $3",
      [INBOX, `${i.client}/`, i.id]);
      if (had.rows.length === 0) {
        await addOnce(db, now, INBOX, `${i.client}/${i.id}`, i);
      }
    },
    async inboxOf(client, limit = 30) {
      return (await rows<InboxItem>(INBOX, `${client}/`)).map((r) => r.value)
        .sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
    },
    async markRead(client) {
      let n = 0;
      for (const r of await rows<InboxItem>(INBOX, `${client}/`)) {
        if (r.value.read) continue;
        await put(INBOX, r.key, { ...r.value, read: true });
        n++;
      }
      return n;
    },
    async hold(h) { await addOnce(db, now, HELD, h.id, h); },
    takeHeld: (at = Date.parse(now())) => takeHeld(db, at),
    async doneHeld(id) {
      await db.query("delete from host_kv where area = $1 and (key = $2 "
        + "or split_part(key, '/', 2) = $2)", [HELD, id]);
    },
    claim: (key, at) => claim(db, now, key, at),
    async release(key) {
      await db.query("delete from host_kv where area = $1 and key = $2",
        [CLAIM, key]);
    },
    async seen(key) {
      return (await db.query("select key from host_kv where area = $1 and "
        + "key = $2", [SEEN, key])).rows.length > 0;
    },
    async once(key) {
      return (await addOnce(db, now, SEEN, key, 1)).rows.length > 0;
    },
  };
}
