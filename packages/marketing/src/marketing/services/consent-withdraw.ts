// What was filed under a thing the client refused goes out of use at
// once: its record leaves the order's material. No file is erased.
import type { MarketingConsent } from "@payroll/contract";
import type { MarketingStore } from "../ports";

export async function marketingWithdrawn(store: MarketingStore,
  no: MarketingConsent): Promise<string[]> {
  const l = await store.list(no.client, "web-material");
  const took: string[] = [];
  for (const x of l.ok ? l.records : []) {
    const r = x.record;
    if (r.consent !== no.id && r.source !== no.subject
      && r.print !== no.subject) continue;
    await store.remove(no.client, "web-material", r.name, x.version);
    took.push(r.name, r.ref, ...(r.print ? [r.print] : []));
  }
  return took;
}
