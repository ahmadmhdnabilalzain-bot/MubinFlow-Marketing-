// The writing operations the YouTube connector offers: publish a film,
// remove a video, reply to a comment and hide it, and list the comments
// waiting. Each takes the worker capability, which is checked first,
// and a key: acting once for each key is `once`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import { commentOf, moderateOn, replyTo, waiting } from "./comments";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import { once, sendOnce } from "./ledger";
import { ytPublish } from "./publish";
import { authed } from "./session";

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

async function publish(ctx: YtCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== PLATFORM) return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const at = await ctx.o.clock.now();
  const nowMs = at.ok ? Date.parse(at.instant) : Number.NaN;
  if (Number.isNaN(nowMs)) return bad("the clock gave no time");
  return once(ctx, client, i.idempotencyKey, "publish", i,
    (steps) => ytPublish(ctx, client, post, nowMs, steps));
}

async function removePost(ctx: YtCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== PLATFORM) return bad("platform");
  const id = i.platformPostId;
  if (!isId(id)) return bad("post id");
  return once(ctx, client, i.idempotencyKey, "removePost", i, () =>
    authed(ctx, client, async (token) => {
      const r = await send(ctx, { client, platform: PLATFORM }, token, {
        method: "DELETE", url: `${HOST.data}/videos`, query: { id } });
      return r.ok && r.status === 204 ? marketingOk()
        : r.ok ? marketingRefuse("platform-error", "YouTube did not "
          + "confirm it") : r;
    }));
}

async function talk(ctx: YtCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; words?: unknown;
  conversationId?: unknown; commentId?: unknown; action?: unknown;
}): Ans<object> {
  if (i.platform !== PLATFORM) return bad("platform");
  const reply = i.action === undefined;
  if (reply && !(typeof i.words === "string" && i.words.trim().length > 0
    && i.words.length <= 2000 && marketingIsPlainText(i.words))) {
    return bad("words");
  }
  if (!reply && !["hide", "delete", "report"].includes(String(i.action))) {
    return bad("action");
  }
  const c = await commentOf(ctx, client,
    reply ? i.conversationId : i.commentId);
  if (!c.ok) return c;
  return once(ctx, client, i.idempotencyKey, reply ? "reply" : "moderate",
    i, (steps) => authed(ctx, client, async (token) => reply
      ? sendOnce(steps, "reply", "YouTube said:", () => replyTo(ctx,
        client, token, c.comment, String(i.words)))
      : moderateOn(ctx, client, token, c.comment, i.action as "hide")));
}

/** The writing operations offered. */
export function youtubeWrites(ctx: YtCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
    reply: gated((c, i: never) => talk(ctx, c, i)) as Writes["reply"],
    moderate: gated((c, i: never) => talk(ctx, c, i)) as
      Writes["moderate"],
    listConversations: async (client, platform) => platform !== PLATFORM
      ? marketingOk({ conversations: [] })
      : authed(ctx, client, (t, s) => waiting(ctx, client, t, s)),
  };
}
