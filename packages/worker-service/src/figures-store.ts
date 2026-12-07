// What the figures code asks of the Store, in small pieces: write a
// record whether or not it exists, read a platform's days by key range.
import type {
  MarketingCollection, MarketingRecordOf, MarketingStore,
} from "@payroll/marketing/marketing";

/** Writes a record: creates it, or replaces what is there. */
export async function upsert<C extends MarketingCollection>(
  store: MarketingStore, client: string, collection: C,
  key: string, record: MarketingRecordOf<C>,
): Promise<{ ok: true; created: boolean } | { ok: false }> {
  const at = await store.get(client, collection, key);
  if (!at.ok) {
    const r = await store.create(client, collection, record);
    return r.ok ? { ok: true, created: true } : { ok: false };
  }
  const r = await store.replace(client, collection, record, at.version);
  return r.ok ? { ok: true, created: false } : { ok: false };
}

/** Writes a record only if it is new; says whether it was. */
export async function createOnce<C extends MarketingCollection>(
  store: MarketingStore, client: string, collection: C,
  record: MarketingRecordOf<C>): Promise<boolean> {
  const r = await store.create(client, collection, record);
  return r.ok;
}

/** One platform's daily readings from a day to a day, by key range. */
export async function dailyReadings(store: MarketingStore, client: string,
  platform: string, from: string, to: string) {
  const r = await store.range(client, "daily-reading", {
    from: `${platform}/${from}`, to: `${platform}/${to}`, limit: 400 });
  return r.ok ? r.records.map((x) => x.record) : [];
}

