// The writing operations the LinkedIn connector offers: publish,
// remove a post, reply to a comment, delete one and list the
// comments waiting. Each takes the worker capability, which is
// checked first, and a key: acting once for each key is `once`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { isPost, rl, send, type Ans } from "./api";
import { commentOf, deleteComment, replyTo, waiting } from "./comments";
import type { LiCtx } from "./ctx";
import { once, sendOnce } from "./ledger";
import { liPublish } from "./publish";
import { extrasOf } from "./plan";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost" | "reply"
  | "moderate" | "listConversations">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** Wraps an operation: the worker capability, then the key. */
const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

async function publish(ctx: LiCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== "linkedin") return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const x = extrasOf(post);
  if (typeof x === "string") return bad(`platform field ${x}`);
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    liPublish(ctx, client, o.session, post, x, steps));
}

async function removePost(ctx: LiCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== "linkedin") return bad("platform");
  if (!isPost(i.platformPostId)) return bad("post id");
  const urn = i.platformPostId;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await send(ctx, client, o.session.token, { method:
      "DELETE", path: `posts/${rl(urn)}` });
    return r.ok ? marketingOk() : r;
  });
}

async function talk(ctx: LiCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; words?: unknown;
  conversationId?: unknown; commentId?: unknown; action?: unknown;
}): Ans<object> {
  if (i.platform !== "linkedin") return bad("platform");
  const reply = i.action === undefined;
  if (reply && !(typeof i.words === "string" && i.words.trim().length > 0
    && i.words.length <= 1250 && marketingIsPlainText(i.words))) {
    return bad("words (LinkedIn's comments page gives no length; at "
      + "most 1250 here)");
  }
  if (!reply && !["hide", "delete", "report"].includes(String(i.action))) {
    return bad("action");
  }
  if (!reply && i.action !== "delete") return marketingRefuse(
    "operation-not-offered", `LinkedIn: the comments page shows no way `
    + `to ${String(i.action)} a comment; only delete`);
  const c = await commentOf(ctx, client, reply ? i.conversationId
    : i.commentId);
  if (!c.ok) return c;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const { session } = o;
  return once(ctx, client, i.idempotencyKey, reply ? "reply"
    : "moderate", i, async (st) => reply ? sendOnce(st, "reply",
    () => replyTo(ctx, client, session, c.comment, String(i.words)))
    : deleteComment(ctx, client, session, c.comment));
}

/** The writing operations offered. */
export function liWrites(ctx: LiCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
    reply: gated((c, i: never) => talk(ctx, c, i)) as Writes["reply"],
    moderate: gated((c, i: never) => talk(ctx, c, i)) as
      Writes["moderate"],
    listConversations: async (client, platform) => {
      if (platform !== "linkedin") return marketingOk({
        conversations: [] });
      const o = await openSession(ctx, client);
      return o.ok ? waiting(ctx, client, o.session) : o;
    },
  };
}
