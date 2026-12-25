// A full intake list for the moment of payment (LEDGER 5dp), taken back
// after it: a test then files its own answers, or none.
import { marketingChatKey } from "@payroll/contract";
import type { MarketingStore } from "@payroll/marketing/marketing";
import { giveList } from "../../signup/tests/list-kit";

type H = { ports: { store: MarketingStore };
  db: { query: (sql: string, args: unknown[]) => Promise<unknown> } };

export async function listStandIn(h: H, client: string, order: string,
  service: string) {
  const store = h.ports.store;
  const key = marketingChatKey(client, service as "website");
  const had = await store.get(client, "intake-chat", key);
  await giveList(store, client, order, service);
  return async () => {
    if (had.ok) {
      const now = await store.get(client, "intake-chat", key);
      if (!now.ok) return;
      await store.replace(client, "intake-chat", had.record, now.version);
      return;
    }
    await h.db.query("delete from records where client = $1 and "
      + "collection = 'intake-chat' and key = $2", [client, key]);
  };
}
