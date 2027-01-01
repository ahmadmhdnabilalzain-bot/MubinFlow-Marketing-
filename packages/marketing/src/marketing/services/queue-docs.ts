// Finding a stored document by what it is: its artifact, version and,
// where the cadence has one, its period and key; and reading what the
// strategy stored about being major. The Store's own key is not
// relied on.
import {
  marketingDocumentIdentity, type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

/** A document asked for: artifact and version, and the period and
 * key when they are known. */
export type MarketingDocumentRef = {
  artifact: string; version: number; period?: string | undefined;
  key?: string | undefined; jobNumber?: string | undefined;
};

/** A stored document with the version the Store holds it at. */
export type MarketingFound = { record: MarketingStoredDocument;
  version: number };

/** The one stored document the reference names; a reference that fits
 * two (the same version of two periods) is refused. */
export async function marketingFindDocument(
  s: Pick<MarketingStoreOps, "list">, client: string,
  ref: MarketingDocumentRef,
): Promise<MarketingActAnswer<{ found: MarketingFound }>> {
  const all = await s.list(client, "document", (d) =>
    d.envelope.artifact === ref.artifact && d.envelope.version === ref.version
    && (ref.period === undefined || d.period === undefined
      || d.period === ref.period)
    && (ref.key === undefined || d.key === ref.key)
    && (ref.jobNumber === undefined || d.jobNumber === undefined
      || d.jobNumber === ref.jobNumber));
  if (!all.ok) return marketingActRefuse("store-failed", all.message);
  if (all.records.length === 0) {
    return marketingActRefuse("not-found", "no such document");
  }
  if (all.records.length > 1) {
    return marketingActRefuse("bad-input",
      "name the period or the key: more than one document fits");
  }
  return marketingOk({ found: all.records[0]! });
}

/** Whether the strategy is major, as stored with it; a strategy that
 * does not say, or none, is taken as major (the approval is asked). */
export function marketingMajorOf(docs: readonly MarketingStoredDocument[]):
  boolean {
  const top = docs.filter((d) => d.envelope.artifact === "marketing-strategy"
    && d.envelope.status !== "superseded")
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  return top?.major ?? true;
}

/** The identity of a stored document, as the contract gives it. */
export const marketingIdentityOf = marketingDocumentIdentity;
