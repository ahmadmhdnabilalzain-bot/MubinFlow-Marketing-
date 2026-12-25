// What the ruling manager reads of a piece at the release gate: the
// brief of the order it was queued for, the client's own words and the
// piece. The road that queues the action knows its order; a piece
// queued before that is traced through the documents it was built from.
import type { MarketingAction } from "@payroll/contract";
import type { MarketingSeen } from "@payroll/engine/marketing";
import type { MarketingPorts } from "../ports";
import { marketingClientWords, marketingSignedBrief } from "./talk-seen";

type Store = MarketingPorts["store"];
const ID = /^[A-Za-z0-9_.:-]+$/;
export const MARKETING_NO_ORDER = "No order is tied to this.";

/** The words of a stored body: a post's, a reply's, or none. */
export function marketingWordsIn(body: unknown): string[] {
  const b = body as { words?: unknown; subject?: unknown } | null;
  // a send's subject line is read with its words
  return [b?.subject, b?.words].flatMap((w) => typeof w === "string"
    ? w.split(/\r?\n/).filter((l) => l.trim() !== "") : []);
}

/** The body an action carries: its post, or its payload's body. */
export async function marketingActionBody(store: Pick<Store, "get">,
  a: MarketingAction): Promise<unknown> {
  const own = a.payload.type === "post" ? "post" : "payload";
  if (!ID.test(a.payload.ref)) return null;
  const got = await store.get(a.client, own, a.payload.ref);
  if (!got.ok) return null;
  return own === "post" ? got.record
    : (got.record as { body?: unknown }).body;
}

/** The order's job number: the action's own, else the one job of the
 * documents its post was built from. Undefined where there is none. */
export async function marketingActionJob(store: Store,
  a: MarketingAction): Promise<string | undefined> {
  if (a.jobNumber !== undefined) return a.jobNumber;
  if (a.payload.type !== "post" || !ID.test(a.payload.ref)) return undefined;
  const post = await store.get(a.client, "post", a.payload.ref);
  if (!post.ok) return undefined;
  const refs = post.record.builtFrom ?? [];
  const docs = await store.list(a.client, "document", (d) =>
    refs.some((r) => r.artifact === d.envelope.artifact
      && r.version === d.envelope.version));
  if (!docs.ok) throw new Error(`the piece's order: ${docs.message}`);
  const jobs = new Set(docs.records.flatMap((d) =>
    d.record.jobNumber ? [d.record.jobNumber] : []));
  return jobs.size === 1 ? [...jobs][0] : undefined;
}

/** The ruler's view of the piece action `id` carries. */
export async function marketingGateSeen(store: Store, client: string,
  id: string): Promise<MarketingSeen> {
  const got = await store.get(client, "action", id);
  if (!got.ok) throw new Error(`the piece to rule on: no action ${id}`);
  const a = got.record;
  const work = marketingWordsIn(await marketingActionBody(store, a))
    .join("\n");
  if (!work) throw new Error(`the piece of action ${id} has no words`);
  const job = await marketingActionJob(store, a);
  return { brief: job === undefined ? MARKETING_NO_ORDER
    : await marketingSignedBrief(store, client, job),
  client: await marketingClientWords(store, client), work };
}
