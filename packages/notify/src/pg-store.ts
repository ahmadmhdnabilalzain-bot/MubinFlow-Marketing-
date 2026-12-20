// The notification store in the host's database, so the web app and the
// runner (two processes) see the same devices, bell and held pushes.
// Every record is one row of `host_kv` (areas `notify/...`), so no two
// writers rewrite a shared document, and `once` is one conditional
// insert: the first caller wins, however many processes ask.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { Held, InboxItem, NotifyStore, Sub } from "./store";

const SUBS = "notify/sub", INBOX = "notify/inbox", HELD = "notify/held";
const SEEN = "notify/seen";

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
    async addInbox(i) { await put(INBOX, `${i.client}/${i.at}/${i.id}`, i); },
    async inboxOf(client, limit = 30) {
      return (await rows<InboxItem>(INBOX, `${client}/`)).reverse()
        .slice(0, limit).map((r) => r.value);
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
    async hold(h) { await put(HELD, `${h.at}/${h.id}`, h); },
    async takeHeld() {
      // each row is taken by the one process whose delete returns it
      const out: Held[] = [];
      for (const r of await rows<Held>(HELD, "")) {
        const d = await db.query("delete from host_kv where area = $1 "
          + "and key = $2 returning key", [HELD, r.key]);
        if (d.rows.length > 0) out.push(r.value);
      }
      return out;
    },
    async once(key) {
      const r = await db.query("insert into host_kv values ($1, $2, $3, "
        + "$4) on conflict (area, key) do nothing returning key",
      [SEEN, key, "1", now()]);
      return r.rows.length > 0;
    },
  };
}
