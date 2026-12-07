// Comments waiting for an answer, replies, and hiding, from the
// commentThreads, comments and setModerationStatus pages (read
// 2026-12-07). A thread is shown to the product as a conversation whose
// id is made from the platform's own (a lower-case UUID); the
// platform's id is kept in the ledger and never taken from a caller.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { isCursor, isId, send, type Ans, type Json } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import type { Session } from "./session";

type Conversation = Awaited<ReturnType<
  MarketingConnector["listConversations"]>> extends infer A
  ? A extends { ok: true; conversations: (infer C)[] } ? C : never : never;
/** Pages of 100 threads looked at for one listing. */
const MAX_PAGES = 3;
const who = (client: string) => ({ client, platform: PLATFORM });

/** A UUID made from a platform's id, the same each time. */
export function uuidFor(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Whether a thread still waits for the channel: not its own, and no
 * reply of its own among the replies. A thread whose replies are only
 * partly shown (at most 5 are) and none of them its own cannot be told,
 * and is left out. */
function waitsFor(t: Json, channel: string): boolean {
  const top = t.snippet?.topLevelComment?.snippet ?? {};
  if (top.authorChannelId?.value === channel) return false;
  const shown: Json[] = t.replies?.comments ?? [];
  const total = Number(t.snippet?.totalReplyCount ?? shown.length);
  if (shown.some((c) => c.snippet?.authorChannelId?.value === channel)) {
    return false;
  }
  return total === 0 || total <= shown.length;
}

/** The threads waiting: top-level comments the channel has not
 * answered, across its videos (1 unit a page). */
export async function waiting(ctx: YtCtx, client: string, token: string,
  s: Session): Ans<{ conversations: Conversation[] }> {
  const out: Conversation[] = [];
  let page: string | undefined;
  for (let i = 0; i < MAX_PAGES; i++) {
    const r = await send(ctx, who(client), token, { method: "GET",
      url: `${HOST.data}/commentThreads`, query: { part: "snippet,replies",
        allThreadsRelatedToChannelId: s.channel, maxResults: 100,
        textFormat: "plainText", order: "time",
        ...(page ? { pageToken: page } : {}) } });
    if (!r.ok) return r;
    const items: Json[] = Array.isArray(r.json.items) ? r.json.items : [];
    for (const t of items.filter((x) => isId(x.id) && waitsFor(x, s.channel))) {
      const top = t.snippet.topLevelComment;
      const words = String(top?.snippet?.textOriginal
        ?? top?.snippet?.textDisplay ?? "");
      if (!isId(top?.id) || !words || t.snippet.canReply === false) continue;
      const id = uuidFor(client, PLATFORM, t.id);
      await ctx.ledger.put(client, `conv:${id}`, { shape: "", op: "conv",
        steps: { platform: PLATFORM, comment: top.id } });
      out.push({ id, platform: PLATFORM, textData: words.slice(0, 2000) });
    }
    page = isCursor(r.json.nextPageToken) ? r.json.nextPageToken
      : undefined;
    if (!page) break;
  }
  return marketingOk({ conversations: out });
}

/** The platform's own id for a conversation this connector listed. */
export async function commentOf(ctx: YtCtx, client: string,
  conversation: unknown): Ans<{ comment: string }> {
  const e = typeof conversation === "string"
    ? await ctx.ledger.get(client, `conv:${conversation}`) : undefined;
  if (!e || e.steps.platform !== PLATFORM || !e.steps.comment) {
    return marketingRefuse("not-found", "no such conversation was listed "
      + "for this client on this platform");
  }
  return marketingOk({ comment: e.steps.comment });
}

/** Replies to a top-level comment (50 units). */
export function replyTo(ctx: YtCtx, client: string, token: string,
  comment: string, words: string): Ans<object> {
  return send(ctx, who(client), token, { method: "POST",
    url: `${HOST.data}/comments`, query: { part: "snippet" },
    json: { snippet: { parentId: comment, textOriginal: words } } });
}

/** Hides a comment (`rejected`, 50 units). Deleting is the author's
 * alone, and no page offers a report: both refuse. */
export async function moderateOn(ctx: YtCtx, client: string, token: string,
  comment: string, action: "hide" | "delete" | "report"): Ans<object> {
  if (action === "delete") return marketingRefuse("operation-not-offered",
    "only a comment's author can delete it (comments.delete page); the "
    + "channel can hide it instead");
  if (action === "report") return marketingRefuse("operation-not-offered",
    "no way to report a comment was read on YouTube's pages");
  return send(ctx, who(client), token, { method: "POST",
    url: `${HOST.data}/comments/setModerationStatus`,
    query: { id: comment, moderationStatus: "rejected" } });
}
