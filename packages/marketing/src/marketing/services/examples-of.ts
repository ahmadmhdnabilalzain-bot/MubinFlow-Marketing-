// LEDGER 5dv: the examples of one order, read from the chat that took
// them, for the steps the host runs.
import {
  marketingExamplesBlock, type MarketingExample,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** The block for the order (or, with no order in hand, the service) of
 * this client; undefined when no chat of theirs is for it. */
export async function marketingExamplesOf(
  store: Pick<MarketingStore, "list">, client: string,
  of: { order?: string | undefined; service?: string | undefined }):
  Promise<string | undefined> {
  const got = await store.list(client, "intake-chat");
  const mine = (got.ok ? got.records : []).map((r) => r.record).filter((r) =>
    r.client === client && (of.order ? r.order === of.order
      : r.service === of.service));
  if (mine.length === 0) return undefined;
  return marketingExamplesBlock(mine.flatMap((r) =>
    r.benchmarks as MarketingExample[]));
}
