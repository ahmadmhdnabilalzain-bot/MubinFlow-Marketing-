// A download is a delivery: it waits while a talk about it has no final
// confirmation (the doors' own rule, talk-door).
import {
  marketingAboutDelivery, marketingAboutPost, marketingTalkShut,
} from "@payroll/marketing/marketing";
import type { MarketingStore } from "@payroll/marketing/marketing";

/** A job's or an order's download. */
export async function jobTalkShut(store: MarketingStore, client: string,
  job: string): Promise<boolean> {
  return await marketingTalkShut(store, client,
    marketingAboutDelivery({ jobs: [job], orders: [job] })) !== null;
}

/** A kept file: the client's own uploads are theirs already. */
export async function fileTalkShut(store: MarketingStore, client: string,
  ref: string): Promise<boolean> {
  const intake = await store.get(client, "intake", client);
  if (intake.ok && intake.record.files.some((f) => f.ref === ref)) {
    return false;
  }
  const posts = await store.list(client, "post", (p) =>
    p.media.includes(ref));
  if (!posts.ok) return true;
  const about = posts.records.length === 0
    ? [marketingAboutDelivery("order-unknown")]
    : await Promise.all(posts.records.map(async (p) => ({
      ...await marketingAboutPost(store, client, p.record),
      delivery: true as const })));
  for (const a of about) {
    if (await marketingTalkShut(store, client, a) !== null) return true;
  }
  return false;
}
