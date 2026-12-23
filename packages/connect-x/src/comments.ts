// Replies to the account's own posts, answering them, and hiding
// them, from the search, create-post and hide-reply pages (read
// 2026-12-07). A reply is shown to the product as a conversation
// whose id is made from X's own (a lower-case UUID); X's id is kept
// in the ledger and never taken from a caller. X's pages give no way
// to tell which replies were answered, so every reply not written by
// the account is listed.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans, type Json } from "./call";
import type { XCtx } from "./ctx";
import { sendOnce, type Steps } from "./ledger";
import type { Session } from "./session";
import { TEXT_MAX } from "./publish";

type Conversation = Awaited<ReturnType<
  MarketingConnector["listConversations"]>> extends infer A
  ? A extends { ok: true; conversations: (infer C)[] } ? C : never : never;
/** The newest own posts looked at, and replies read for each. */
const POSTS_LOOKED_AT = 5, REPLIES_READ = 25;

/** A UUID made from X's id, the same each time. */
export function uuidFor(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The replies waiting, on the account's latest own posts. */
export async function waiting(ctx: XCtx, client: string, s: Session):
  Ans<{ conversations: Conversation[] }> {
  const top = await send(ctx, { client }, s.user, { method: "GET",
    path: `2/users/${s.id}/tweets`, query: { max_results: 5,
      exclude: "replies,retweets", "post.fields": "created_at" } });
  if (!top.ok) return top;
  const mine: Json[] = Array.isArray(top.json.data) ? top.json.data : [];
  const out: Conversation[] = [];
  for (const m of mine.filter((x) => isId(x.id)).slice(0, POSTS_LOOKED_AT)) {
    const r = await send(ctx, { client }, s.user, { method: "GET",
      path: "2/tweets/search/recent", query: { query:
        `in_reply_to_tweet_id:${m.id}`, max_results: REPLIES_READ,
      "post.fields": "author_id,created_at" } });
    if (!r.ok) return r;
    const rows: Json[] = Array.isArray(r.json.data) ? r.json.data : [];
    for (const c of rows.filter((x) => isId(x.id) && x.author_id !== s.id
      && typeof x.text === "string" && x.text)) {
      const id = uuidFor(client, "x", c.id);
      await ctx.ledger.put(client, `conv:${id}`, { shape: "", op: "conv",
        steps: { comment: c.id } });
      out.push({ id, platform: "x", textData: c.text.slice(0, 2000) });
    }
  }
  return marketingOk({ conversations: out });
}

/** X's own id for a conversation this connector listed. */
async function commentOf(ctx: XCtx, client: string, conversation: unknown):
  Ans<{ comment: string }> {
  const e = typeof conversation === "string"
    ? await ctx.ledger.get(client, `conv:${conversation}`) : undefined;
  const id = e?.steps.comment;
  return id && isId(id) ? marketingOk({ comment: id })
    : marketingRefuse("not-found", "no such conversation was listed "
      + "for this client on this platform");
}

/** Resolves the listed id, then replies or hides. */
export async function answer(ctx: XCtx, client: string, s: Session,
  i: { conversationId?: unknown; commentId?: unknown; words?: unknown;
    action?: unknown }, steps: Steps): Ans<object> {
  const reply = i.action === undefined;
  if (!reply && i.action !== "hide") return marketingRefuse(
    "operation-not-offered", i.action === "report" ? "no way to report "
      + "a reply was read on X's pages" : "X's pages let an account hide "
      + "a reply to its post, not delete one");
  const c = await commentOf(ctx, client, reply ? i.conversationId
    : i.commentId);
  if (!c.ok) return c;
  if (!reply) {
    const r = await send(ctx, { client }, s.user, { method: "PUT",
      path: `2/tweets/${c.comment}/hidden`, json: { hidden: true } });
    return r.ok ? (r.json.data?.hidden === true ? marketingOk()
      : marketingRefuse("platform-error", "X did not confirm it")) : r;
  }
  const w = i.words;
  if (typeof w !== "string" || !w.trim() || [...w].length > TEXT_MAX) {
    return marketingRefuse("invalid-input", "words: 1 to 280 characters");
  }
  const r = await sendOnce(steps, "reply", "X said:", () => send(ctx,
    { client }, s.user, { method: "POST", path: "2/tweets", json: {
      text: w, reply: { in_reply_to_tweet_id: c.comment } } }));
  return r.ok ? marketingOk() : r;
}
