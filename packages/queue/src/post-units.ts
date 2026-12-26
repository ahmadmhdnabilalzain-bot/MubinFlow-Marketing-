// The units of the scheduling service (LEDGER 5di): sending one
// approved post to the client's own account.
// A key per post and account means a post is never queued twice, so a
// retry or a second tick cannot post twice. Pure builders; `enqueue`
// puts them in the queue.
import { PRIORITY, type NewUnit, type QueueSettings } from "./types";
import { QUEUE_DEFAULTS } from "./types";

export const POST_KIND = "social-post";
/** Two posts to the client's accounts at once, no more. */
export const POST_QUEUE_SETTINGS: QueueSettings = { ...QUEUE_DEFAULTS,
  kinds: { ...QUEUE_DEFAULTS.kinds, [POST_KIND]: 2 } };

export type PostPayload = { piece: string; platform: string;
  accountId: string; publishAt: string; fingerprint: string;
  caption: string; order: string; attempt: number };

/** The unit that sends one approved post; only built for a post the
 * gate cleared, and keyed so it exists once. */
export function postUnitOf(client: string, p: PostPayload, nowMs: number):
  NewUnit {
  if (!client || !p.piece || !p.accountId) {
    throw new Error("a post unit needs a client, a piece and an account");
  }
  return { id: `post-${client}-${p.order}-${p.piece}-${p.attempt}`
    .slice(0, 120),
    client, kind: POST_KIND, priority: PRIORITY.person,
    uniqueKey: `post:${p.order}:${p.piece}:${p.accountId}:${p.attempt}`,
    payload: p,
    notBeforeMs: nowMs };
}
