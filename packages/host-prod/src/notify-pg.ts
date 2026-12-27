// The team's and people's inboxes on the production host, in its database:
// the runner puts, the web reads, and a restart keeps them.
import { MarketingInboxItem } from "@payroll/contract";
import {
  marketingInbox, type MarketingClock, type MarketingNotify,
} from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue } from "./kv";

export function pgNotify(db: SqlRunner, clock: MarketingClock,
  ids: () => string): MarketingNotify {
  const area = (client: string) => `notice/${client}`;
  const kv = (client: string) => pgKeyValue(db, area(client),
    () => new Date().toISOString());
  const rows = async (client: string) => (await db.query("select key, "
    + "value from host_kv where area = $1", [area(client)])).rows
    .map((r) => ({ key: String(r.key),
      item: MarketingInboxItem.parse(JSON.parse(String(r.value))) }))
    .sort((a, b) => a.item.at.localeCompare(b.item.at));
  return marketingInbox(clock, ids, {
    // one insert wins, in whatever process
    add: async (client, key, item) => {
      await db.query("insert into host_kv values ($1, $2, $3, $4) on "
        + "conflict (area, key) do nothing",
      [area(client), key, JSON.stringify(item), item.at]);
      const held = await kv(client).get(key);
      return held ? MarketingInboxItem.parse(JSON.parse(held)) : item;
    },
    all: async (client) => (await rows(client)).map((r) => r.item),
    replace: async (client, item) => {
      for (const r of await rows(client)) {
        if (r.item.id === item.id) {
          await kv(client).put(r.key, JSON.stringify(item));
        }
      }
    },
  });
}
