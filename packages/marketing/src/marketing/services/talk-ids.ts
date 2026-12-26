// The id of a talk about a piece: one function for each kind of talk,
// used by every place that creates, reads or confirms it. Two pieces,
// versions, periods, keys or orders never share one, so one's yes never
// closes another's fault. A part that is missing throws; a part that is
// rightly absent has a value of its own.
// No order is running and there is no client, so old ids need no road.
import {
  marketingDocumentStorageKey, type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";

/** The order of a talk whose order is really not known. */
export const MARKETING_NO_ORDER = "no-order";

function parts(kind: string, named: Record<string, string>): string {
  const bare = Object.keys(named).filter((k) => !named[k]);
  if (bare.length > 0) {
    throw new Error(`the ${kind} talk has no ${bare.join(", ")}`);
  }
  return marketingKeyedId(kind, ...Object.values(named));
}

type Doc = MarketingStoredDocument;

/** A hand-over: the order that uses the document, the document itself
 * (its order, artifact, period, key and version) and who reads it. */
export const marketingHandOverTalkId = (i: { client: string;
  order: string | undefined; doc: Doc; reader: string }) =>
  parts("handover", { client: i.client,
    order: i.order ?? MARKETING_NO_ORDER,
    document: marketingDocumentStorageKey(i.doc), reader: i.reader });

/** A point: the order at work, the document it is on (every version of
 * it) and the point with the version of the point's own words. The
 * order is the task's: a version handed in does not name it. */
export const marketingPointTalkId = (i: { client: string;
  order: string | undefined; doc: Doc; point: string; version: number }) =>
  parts("talk", { client: i.client,
    order: i.order ?? MARKETING_NO_ORDER,
    artifact: i.doc.envelope.artifact, key: i.doc.key ?? "-",
    period: i.doc.period ?? "-", point: i.point,
    version: String(i.version) });
