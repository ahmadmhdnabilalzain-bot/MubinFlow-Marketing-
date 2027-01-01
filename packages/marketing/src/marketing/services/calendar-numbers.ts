// A new version of an order's calendar never drops the number of a slot
// that has made work (a paid attempt, a hand-in or a post): that work is
// found by the number alone, and would be made and paid again.
import type { MarketingArtifactSubmitInput, MarketingStoredDocument }
  from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPieceIdOf } from "./piece-id";
import { marketingPieceKeyIn, marketingPostIdFor, marketingSlotKey }
  from "./piece-work";
import { marketingKeptAll } from "./talks-read";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Doc = MarketingStoredDocument;
type Slot = { id: string; platform: string };
const slotsOf = (body: unknown) =>
  (body as { postSlots?: Slot[] }).postSlots ?? [];

async function hasWork(tx: MarketingStoreOps, client: string, cal: Doc,
  slot: Slot, docs: readonly Doc[]): Promise<boolean> {
  const key = marketingSlotKey(slot.id);
  if (docs.some((d) => d.key === key
    && (!d.jobNumber || !cal.jobNumber || d.jobNumber === cal.jobNumber))) {
    return true;
  }
  const own = await marketingPieceKeyIn(tx, client, key, cal);
  const pieces = new Set([key, own].map((k) =>
    marketingPieceIdOf(client, k, "slot")));
  const made = await tx.list(client, "media-attempt", (a) =>
    pieces.has(a.piece));
  if (!made.ok) throw new Error(made.message);
  if (made.records.length) return true;
  const post = await tx.get(client, "post",
    await marketingPostIdFor(tx, client, cal, slot));
  if (!post.ok && post.code !== "not-found") throw new Error(post.message);
  return post.ok;
}

/** The refusal of a calendar that loses a made slot's number, or null. */
export async function marketingNumbersCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const { artifact, version } = i.document.envelope;
  if (artifact !== "content-calendar") return null;
  const { client, task } = env.run;
  const l = await marketingKeptAll(tx, client, "document",
    (d) => d.period === task.period);
  if (l.is === "unread") {
    return marketingToolNo("store-failed", "the calendar before this one "
      + "could not be read: submit it again");
  }
  const docs = l.records.map((x) => x.record);
  const before = docs.filter((d) => d.envelope.artifact === artifact
    && d.jobNumber === task.jobNumber && d.envelope.version <= version)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  if (!before) return null;
  const kept = new Set(slotsOf(i.document.body)
    .map((s) => marketingSlotKey(s.id)));
  const others = docs.filter((d) => d.envelope.artifact !== artifact);
  const lost: string[] = [];
  for (const slot of slotsOf(before.body)) {
    if (!kept.has(marketingSlotKey(slot.id))
      && await hasWork(tx, client, before, slot, others)) {
      lost.push(slot.id);
    }
  }
  return lost.length ? marketingToolNo("not-ready", "held: these slot "
    + `numbers have made work and are missing: ${lost.join(", ")}. Keep `
    + "each number. Where the client wants one gone, set its publishStatus "
    + "to pulled in postAssetsAndApprovals") : null;
}
