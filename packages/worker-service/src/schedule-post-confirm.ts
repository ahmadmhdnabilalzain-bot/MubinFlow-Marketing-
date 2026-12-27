// An accepted post is not yet a published one: its state is read back
// once its time has come; a publish that failed is tried once more, then
// handed to the client.
import { postOf } from "./schedule-post-words";
import { externalIdOf } from "./schedule-post-once";
import { handOver } from "./schedule-post-handover";
import { clearMatter, fileMatter } from "./schedule-post-matter";
import { spent, tell, type Run } from "./schedule-core";
import * as say from "./schedule-order-texts";

export async function confirmPosts(r: Run): Promise<void> {
  for (const [id, sent] of Object.entries(r.s.sent)) {
    const pl = r.s.planned[id];
    if (!sent.postId || sent.seen || !pl || r.s.held[id]?.[0] === "partial"
      || Date.parse(pl.publishAt) > Date.parse(r.at)) continue;
    const externalId = externalIdOf(r.client, r.order,
      { piece: id, accountId: pl.accountId });
    let row;
    try {
      row = await r.p.zernio.postState(externalId, sent.postId);
    } catch (x) {
      // read again at the next tick; the team sees why meanwhile
      await fileMatter(r.e, r.client, r.order, id,
        `post state not read: ${(x as Error).message}`, r.at);
      continue;
    }
    if (row?.status === "failed" || row?.status === "cancelled") {
      await publishFailed(r, id);
    } else if (row?.status === "published" || row?.status === "partial") {
      sent.seen = true;
      await clearMatter(r.e, r.client, r.order, id, r.at);
      await told(r, id, row);
    }
  }
}

/** A post that is out says nothing more: its time was told with the
 * calendar. One that went only in part is named. */
async function told(r: Run, id: string, row: {
  status?: string; platforms?: { platform: string; status?: string }[] }) {
  if (row.status === "published") return;
  const named = (failed: boolean) => (row.platforms ?? []).filter((p) =>
    (p.status === "failed") === failed).map((p) => p.platform)
    .join(", ") || "-";
  await fileMatter(r.e, r.client, r.order, id,
    `partial: not published: ${named(true)}`, r.at);
  await tell(r, `partly/${id}`, say.partly(postOf(r.s, id), named(false),
    named(true)));
}

async function publishFailed(r: Run, id: string) {
  delete r.s.sent[id];
  r.s.attempts[id] = (r.s.attempts[id] ?? 0) + 1;
  r.s.held[id] = ["publish-failed"];
  (r.s.was ??= {})[id] = r.s.planned[id]!.publishAt;
  delete r.s.planned[id];
  await fileMatter(r.e, r.client, r.order, id, "publish-failed", r.at);
  if (spent(r.s, id)) await handOver(r, id);
}
