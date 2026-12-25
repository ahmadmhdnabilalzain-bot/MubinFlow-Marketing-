// The writing operations the connector offers: publish, remove a post
// or gallery item, reply to a review, and list the reviews waiting.
// Each writing one takes the worker capability, checked first, and a
// key: acting once for each key is `once`. Hiding, deleting or
// reporting a review is not offered (see the README).
import { classed } from "../../../tools/lib/frame-rate.mjs";
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { asClient } from "./api";
import type { Ans } from "./call";
import { HOSTS, PLATFORM, type GbpCtx } from "./ctx";
import { once } from "./ledger";
import { planOf } from "./plan";
import { ownName, publishItem } from "./publish";
import { replyTo, reviewOf, waiting } from "./reviews";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost" | "reply"
  | "listConversations">;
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

async function publish(ctx: GbpCtx, client: string,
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
  const plan = planOf(post);
  if (!plan.ok) return plan;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    publishItem(classed(ctx, post.rateClass, post.holds), client,
      o.session, post, plan, steps));
}

async function removePost(ctx: GbpCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== PLATFORM) return bad("platform");
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const id = i.platformPostId;
  const edge = ["localPosts", "media"].find((e) =>
    ownName(o.session, id, e));
  if (!edge || typeof id !== "string") return bad("post id: a name under "
    + "the linked location");
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await asClient(ctx, client, o.session, { method: "DELETE",
      url: `${HOSTS.v4}/${id}` });
    return r.ok ? marketingOk() : r;
  });
}

async function reply(ctx: GbpCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; words?: unknown;
  conversationId?: unknown;
}): Ans<object> {
  if (i.platform !== PLATFORM) return bad("platform");
  const words = i.words;
  if (!(typeof words === "string" && words.trim().length > 0
    && marketingIsPlainText(words))) return bad("words");
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const c = await reviewOf(ctx, client, o.session, i.conversationId);
  if (!c.ok) return c;
  return once(ctx, client, i.idempotencyKey, "reply", i, () =>
    replyTo(ctx, client, o.session, c.review, words));
}

/** The writing operations offered. */
export function gbpWrites(ctx: GbpCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
    reply: gated((c, i: never) => reply(ctx, c, i)) as Writes["reply"],
    listConversations: async (client, platform) => {
      if (platform !== PLATFORM) return marketingOk({ conversations: [] });
      const o = await openSession(ctx, client);
      return o.ok ? waiting(ctx, client, o.session) : o;
    },
  };
}
