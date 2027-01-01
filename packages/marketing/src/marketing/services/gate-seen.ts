// What the ruling manager reads of a piece at the release gate: the
// brief of the order it was queued for, the client's own words and the
// piece. The road that queues the action knows its order; a piece
// queued before that is traced through the documents it was built from.
import type { MarketingAction, MarketingArtifactId }
  from "@payroll/contract";
import { marketingServiceOf, type MarketingSeen }
  from "@payroll/engine/marketing";
import type { MarketingPorts } from "../ports";
import type { MarketingMatterAbout } from "./matter-order";
import { marketingMatterSeen } from "./talk-seen";

type Store = MarketingPorts["store"];
const ID = /^[A-Za-z0-9_.:-]+$/;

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

/** The documents a post was built from; none for another action. */
async function builtFrom(store: Store, a: MarketingAction) {
  if (a.payload.type !== "post" || !ID.test(a.payload.ref)) return [];
  const post = await store.get(a.client, "post", a.payload.ref);
  if (!post.ok) return [];
  const refs = post.record.builtFrom ?? [];
  const docs = await store.list(a.client, "document", (d) =>
    refs.some((r) => r.artifact === d.envelope.artifact
      && r.version === d.envelope.version));
  if (!docs.ok) throw new Error(`the piece's order: ${docs.message}`);
  return docs.records.map((d) => d.record);
}

/** The order's job number: the action's own, else the one job of the
 * documents its post was built from. Undefined where there is none. */
export async function marketingActionJob(store: Store,
  a: MarketingAction): Promise<string | undefined> {
  if (a.jobNumber !== undefined) return a.jobNumber;
  const jobs = new Set((await builtFrom(store, a)).flatMap((d) =>
    d.jobNumber ? [d.jobNumber] : []));
  return jobs.size === 1 ? [...jobs][0] : undefined;
}

// an action that is no post is a piece of one of these
const ACTS: Record<string, string> = { pause: "paid-social",
  reply: "organic-social", moderate: "organic-social" };

/** What the piece says of itself: its service, and its period or else
 * the day it was made. What it does not say is left unknown. */
async function pieceAbout(store: Store, a: MarketingAction):
  Promise<MarketingMatterAbout> {
  if (a.payload.type !== "post") {
    return { service: ACTS[a.payload.type], on: a.dueAt };
  }
  const docs = await builtFrom(store, a);
  const services = new Set(docs.flatMap((d) =>
    marketingServiceOf(d.envelope.artifact as MarketingArtifactId) ?? []));
  return {
    service: services.size === 1 ? [...services][0] : undefined,
    period: docs.flatMap((d) => d.period ?? []).sort().at(-1),
    on: docs.map((d) => d.envelope.date).filter(Boolean).sort().at(-1) };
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
  return marketingMatterSeen(store, client,
    await marketingActionJob(store, a), work, false,
    { matter: id, ...await pieceAbout(store, a) });
}
