// The id of a talk about a piece: one function for each kind of talk,
// used by every place that creates, reads or confirms it. Two pieces,
// versions, periods, keys or orders never share one, so one's yes never
// closes another's fault. A point is named by its document alone, never
// by the run that speaks. A part that is missing throws; a part that is
// rightly absent has a value of its own.
// No order is running and there is no client, so old ids need no road.
import {
  marketingDocumentStorageKey, type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";

/** Marks a name of this rule: an open talk about a piece without it is
 * under an old name. */
export const MARKETING_TALK_NAME = "d2-";

/** The order of a talk whose order is really not known. */
export const MARKETING_NO_ORDER = "no-order";

function parts(kind: string, named: Record<string, string>): string {
  const bare = Object.keys(named).filter((k) => !named[k]);
  if (bare.length > 0) {
    throw new Error(`the ${kind} talk has no ${bare.join(", ")}`);
  }
  return MARKETING_TALK_NAME
    + marketingKeyedId(kind, ...Object.values(named));
}

type Doc = MarketingStoredDocument;

/** A hand-over: the order that uses the document, the document itself
 * (its order, artifact, period, key and version) and who reads it. */
export const marketingHandOverTalkId = (i: { client: string;
  order: string | undefined; doc: Doc; reader: string }) =>
  parts("handover", { client: i.client,
    order: i.order ?? MARKETING_NO_ORDER,
    document: marketingDocumentStorageKey(i.doc), reader: i.reader });

/** A point: the document it is on (every version of it: its order,
 * artifact, period and key) and the point with the version of the
 * point's own words. */
export const marketingPointTalkId = (i: { client: string; doc: Doc;
  point: string; version: number }) =>
  parts("talk", { client: i.client,
    order: i.doc.jobNumber ?? MARKETING_NO_ORDER,
    artifact: i.doc.envelope.artifact, key: i.doc.key ?? "-",
    period: i.doc.period ?? "-", point: i.point,
    version: String(i.version) });
