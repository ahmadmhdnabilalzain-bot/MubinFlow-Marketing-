// "goOn" on a post no maker took: one request of the client's, with their
// words, which the walk gives one maker run by the road asks already take.
import { marketingKeyedId } from "./common";
import type { MarketingStoreOps } from "../ports";

export async function marketingRunAsked(tx: MarketingStoreOps,
  client: string, subject: string, n: number, at: string):
  Promise<boolean> {
  const change = await tx.get(client, "client-change",
    subject.slice("sent back ".length));
  if (!change.ok) return false;
  const { by, wordsData, id } = change.record;
  const w = await tx.create(client, "client-request", { client, by,
    ...change.record.order ? { order: change.record.order } : {},
    wordsData, at, id: marketingKeyedId("request", client, id, String(n)) });
  return w.ok || w.code === "exists";
}
