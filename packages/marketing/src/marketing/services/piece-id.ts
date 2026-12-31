// The id of a piece's record, one rule for the orchestrator and the
// render tool: it follows where the piece's work came from.
import { MARKETING_CAMPAIGN_DOCUMENTS } from "@payroll/contract";
import { marketingSlotKindOf } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingKeptAll } from "./talks-read";
import { marketingPieceKeyIn, marketingSlotKey, type MarketingWork }
  from "./piece-work";

export { marketingSlotKey };

/** Where a piece's work came from: a client's request, a slot of a
 * released calendar, or a campaign of a released paid plan. */
export type MarketingPieceOrigin = "request" | "slot" | "campaign";

/** The id of the piece's record: a request's own id; for a slot the id
 * made from the client and the slot's key; for a campaign the same with
 * the word campaign, so a campaign and a slot of one key are two pieces. */
export function marketingPieceIdOf(client: string, key: string,
  origin: MarketingPieceOrigin): string {
  if (origin === "request") return key;
  return origin === "campaign"
    ? marketingKeyedId("piece", client, "campaign", key)
    : marketingKeyedId("piece", client, marketingSlotKey(key));
}

/** The origin of the work on `artifact` for `key`: a request when the
 * client has one with that id, a campaign when the artifact is one a
 * campaign starts, else a slot. */
export async function marketingPieceOriginOf(ops: MarketingStoreOps,
  client: string, key: string, artifact: string):
  Promise<MarketingPieceOrigin> {
  const asked = await ops.get(client, "client-request", key);
  if (asked.ok) return "request";
  return (MARKETING_CAMPAIGN_DOCUMENTS as readonly string[])
    .includes(artifact) ? "campaign" : "slot";
}

/** The id of the piece's record for a step on `artifact` with `key`,
 * of one order: a calendar slot or campaign id that another order named
 * first gets this order a piece of its own (piece-work.ts). */
export async function marketingPieceIdFor(ops: MarketingStoreOps,
  client: string, key: string, artifact: string,
  work?: MarketingWork): Promise<string> {
  const origin = await marketingPieceOriginOf(ops, client, key, artifact);
  const own = origin === "request" || !work ? key
    : await marketingPieceKeyIn(ops, client,
      origin === "slot" ? marketingSlotKey(key) : key, work);
  return marketingPieceIdOf(client, own, origin);
}

/** The kind (`video` or `picture`) of the slot `key` in a released
 * content calendar of the client, or null when none names it. */
export async function marketingSlotKindIn(ops: MarketingStoreOps,
  client: string, key: string): Promise<"video" | "picture" | null> {
  const l = await marketingKeptAll(ops, client, "document", (d) =>
    d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  // a wrong kind would name another piece: the step stops
  if (l.is === "unread") throw new Error(l.why);
  for (const r of l.records) {
    const k = marketingSlotKindOf(r.record.body, key);
    if (k !== null) return k;
  }
  return null;
}
