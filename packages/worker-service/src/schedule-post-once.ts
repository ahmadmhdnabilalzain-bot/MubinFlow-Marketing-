// One post at Zernio for one piece and account, over crashes. Zernio
// keeps an `Idempotency-Key` for 24 hours only (docs.zernio.com/v2, read
// 2026-12-23), so a mark is kept before each send, and a later try looks
// the post up by our own id before anything is sent again. What went out
// in part is said part by part, and never sent again.
import type { PostPayload } from "@payroll/marketing-queue";
import type { JobEnv } from "./jobs";
import type { SchedulePorts } from "./schedule-core";

/** Kept before a send: from then on the post may be at Zernio. */
const SENDING = "schedule-post-sending";

export const externalIdOf = (client: string, order: string,
  body: Pick<PostPayload, "piece" | "accountId">) =>
  `${client}:${order}:${body.piece}:${body.accountId}`;

export type Part = { name: string; went: boolean };
/** A post at Zernio; `parts` only when some of it did not go out. */
export type Went = { id?: string; parts?: Part[] };

type Row = { id?: string; status?: string; platforms?: { platform: string;
  status?: string; platformOptions?: { contentType?: string } }[] };

function wentOf(row: Row | null | undefined, partial: boolean): Went {
  const parts = (row?.platforms ?? []).map((d) => ({ name: d.platform
    + (d.platformOptions?.contentType === "story" ? " story" : " post"),
  went: d.status !== "failed" }));
  return { ...(row?.id ? { id: row.id } : {}),
    ...(partial || row?.status === "partial" ? { parts } : {}) };
}

const mark = (e: JobEnv, id: string, open: boolean, at: string) =>
  e.records.put(SENDING, id, { open, at });

/** What an earlier try made, when it made a post. */
export async function alreadySent(e: JobEnv, p: SchedulePorts,
  externalId: string): Promise<Went | undefined> {
  const was = await e.records.get<{ open: boolean }>(SENDING, externalId);
  if (!was?.open) return undefined;
  const had = await p.zernio.findPost(externalId).catch(() => {
    throw new Error("busy: the posts cannot be read");
  });
  return had ? wentOf(had as Row, false) : undefined;
}

/** Sends it; what went out, or why it was refused. */
export async function sendOnce(e: JobEnv, p: SchedulePorts,
  post: Parameters<SchedulePorts["zernio"]["post"]>[0]
  & { externalId: string }, at: string):
  Promise<Went | { refused: string }> {
  await mark(e, post.externalId, true, at);
  const got = await p.zernio.post(post);
  if (got.outcome === "retry") throw new Error("busy: try again");
  // a plain refusal made no post
  if (got.outcome === "refused") {
    await mark(e, post.externalId, false, at);
    return { refused: got.outcome };
  }
  const body = got.body as (Row & { post?: Row }) | null;
  return wentOf(body?.post ?? body, got.outcome === "partial");
}
