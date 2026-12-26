// Whether a site was really built anew after a ruling: the newest build
// of the order was filed after it and its content is like none before.
import { marketingDocumentStorageKey } from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** The content hash of such a build, or null: nothing is guessed. */
export async function marketingNewBuild(store: MarketingStore,
  client: string, job: string, since: string): Promise<string | null> {
  const docs = await store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === "website-build");
  if (!docs.ok) return null;
  const all = docs.records.map((r) => r.record)
    .sort((a, b) => a.envelope.version - b.envelope.version);
  const last = all.pop();
  const hash = last?.body["contentHash"];
  if (!last || typeof hash !== "string"
    || all.some((d) => d.body["contentHash"] === hash)) return null;
  const key = marketingDocumentStorageKey(last);
  const filed = await store.list(client, "job-history", (e) =>
    e.kind === "version-saved" && e.ref === key && e.at > since);
  return filed.ok && filed.records.length > 0 ? hash : null;
}
