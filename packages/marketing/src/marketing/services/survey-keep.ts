// Keeping the survey's records: a second survey of the same site
// replaces what the first kept.
import type {
  MarketingPageRead, MarketingSiteReading,
} from "@payroll/contract";
import type {
  MarketingCollection, MarketingStore, MarketingStoreOps,
} from "../ports";
import { marketingOk, marketingRefuse } from "../ports";

/** Writes a record, replacing the one of its key if there is one. */
export async function marketingKeepRecord(tx: MarketingStoreOps,
  client: string, collection: MarketingCollection, record: unknown,
  key: string) {
  const w = await tx.create(client, collection, record);
  if (w.ok || w.code !== "exists") return w;
  const was = await tx.get(client, collection, key);
  if (!was.ok) return was;
  const r = await tx.replace(client, collection, record, was.version);
  return r.ok ? r : marketingRefuse(r.code, r.message);
}

/** Writes several records of one collection, all or nothing. */
export async function marketingKeepAll(store: MarketingStore,
  client: string, collection: MarketingCollection,
  rows: { record: unknown; key: string }[]) {
  return store.transaction(client, async (tx) => {
    for (const r of rows) {
      const w = await marketingKeepRecord(tx, client, collection, r.record,
        r.key);
      if (!w.ok) return marketingRefuse("store-failed", w.message);
    }
    return marketingOk({});
  });
}

/** A page read as the record that is kept of it. */
export function marketingReadingOf(client: string, at: string,
  address: string, r: MarketingPageRead): MarketingSiteReading {
  return { client, address, readAt: at, status: r.status, title: r.title,
    description: r.description, language: r.language,
    headings: r.headings, words: r.words, links: r.links, forms: r.forms,
    ...(r.text === undefined ? {} : { text: r.text }),
    ...(r.system === undefined ? {} : { system: r.system }),
    canonical: r.canonical, hreflang: r.hreflang,
    ...(r.logos ? { logos: r.logos } : {}) };
}
