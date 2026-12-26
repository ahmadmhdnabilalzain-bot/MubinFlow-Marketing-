// A download is a delivery: it waits while a talk about it has no final
// confirmation (the doors' own rule, talk-door).
import {
  marketingAboutDelivery, marketingAboutPost, marketingTalkShut,
} from "@payroll/marketing/marketing";
import type { MarketingStore } from "@payroll/marketing/marketing";
import { jobHeld, orderHeld, postHeld, websiteHeld } from "./made-work";
import type { Seat } from "./seat";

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
  if (posts.records.some((p) => p.record.state === "public")) return false;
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

// Work not yet delivered, on any screen or road of the client's: shown to
// nobody while unpaid (made-work) or while a talk about it is open. What
// was delivered stays. The team's own screens do not ask.

export const orderWaits = async (store: MarketingStore, client: string,
  order: string) => await orderHeld(store, client, order)
    || jobTalkShut(store, client, order);

export const jobWaits = async (seat: Seat, store: MarketingStore,
  client: string, job: string) => await jobHeld(seat, store, client, job)
    || jobTalkShut(store, client, job);

/** The website's documents name no job here: any open talk may be
 * about them. */
export const websiteWaits = async (store: MarketingStore,
  client: string) => await websiteHeld(store, client)
    || await marketingTalkShut(store, client,
      marketingAboutDelivery("order-unknown")) !== null;

type Post = Parameters<typeof marketingAboutPost>[2]
  & Parameters<typeof postHeld>[2] & { state: string };

/** A published post is delivered already. */
export const postWaits = async (store: MarketingStore, client: string,
  post: Post) => await postHeld(store, client, post)
    || post.state !== "public" && await marketingTalkShut(store, client,
      { ...await marketingAboutPost(store, client, post),
        delivery: true }) !== null;

/** A document put before the client for a yes. */
export const docWaits = async (store: MarketingStore, client: string,
  artifact: string) => await marketingTalkShut(store, client,
    { order: "order-unknown", piece: [artifact], delivery: true }) !== null;

const CONCEPTS = ["concept-preview", "website-concept-pictures"];

/** A job's concepts: seen, fetched, picked or asked anew only while no
 * talk about them, or about the whole job, is open. */
export const conceptsWait = async (store: MarketingStore, client: string,
  job: string, order: string | null) => await marketingTalkShut(store,
  client, { order: { jobs: [job], orders: [order ?? undefined] },
    piece: CONCEPTS, delivery: true }) !== null;
