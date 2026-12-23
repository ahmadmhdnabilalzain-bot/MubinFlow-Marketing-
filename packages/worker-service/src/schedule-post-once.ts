// One post at Zernio for one piece and account, over crashes. Zernio
// keeps an `Idempotency-Key` for 24 hours only (docs.zernio.com/v2, read
// 2026-12-23), so a mark is kept before each send, and a later try looks
// the post up by our own id before anything is sent again.
import type { PostPayload } from "@payroll/marketing-queue";
import type { JobEnv } from "./jobs";
import type { SchedulePorts } from "./schedule-core";

/** Kept before a send: from then on the post may be at Zernio. */
const SENDING = "schedule-post-sending";

export const externalIdOf = (client: string, order: string,
  body: PostPayload) =>
  `${client}:${order}:${body.piece}:${body.accountId}`;

const mark = (e: JobEnv, id: string, open: boolean, at: string) =>
  e.records.put(SENDING, id, { open, at });

/** The id of the post an earlier try made, when it made one. */
export async function alreadySent(e: JobEnv, p: SchedulePorts,
  externalId: string): Promise<string | undefined> {
  const was = await e.records.get<{ open: boolean }>(SENDING, externalId);
  if (!was?.open) return undefined;
  const had = await p.zernio.findPost(externalId).catch(() => {
    throw new Error("busy: the posts cannot be read");
  });
  return had?.id;
}

/** Sends it; its id, or why it was refused. */
export async function sendOnce(e: JobEnv, p: SchedulePorts,
  post: Parameters<SchedulePorts["zernio"]["post"]>[0]
  & { externalId: string }, at: string):
  Promise<string | { refused: string } | undefined> {
  await mark(e, post.externalId, true, at);
  const got = await p.zernio.post(post);
  if (got.outcome === "retry") throw new Error("busy: try again");
  // a plain refusal made no post
  if (got.outcome === "refused") await mark(e, post.externalId, false, at);
  if (got.outcome !== "posted") return { refused: got.outcome };
  return (got.body as { id?: string } | null)?.id;
}
