// The writing operations offered: publish, remove a post, reply to
// a reply and hide it, and list the replies waiting. Each takes the
// worker capability, which is checked first, and a key: acting once
// for each key is `once`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import { answer, waiting } from "./comments";
import type { XCtx } from "./ctx";
import { once } from "./ledger";
import { xPublish } from "./publish";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost" | "reply"
  | "moderate" | "listConversations">;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const KINDS = ["text", "image", "carousel", "short-video", "long-video"];

const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

async function publish(ctx: XCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== "x") return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (!KINDS.includes(post.kind)) return marketingRefuse(
    "operation-not-offered", `X's pages read here offer no `
    + `"${post.kind}" post`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    xPublish(ctx, client, o.session, post, steps));
}

async function removePost(ctx: XCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== "x") return bad("platform");
  if (!isId(i.platformPostId)) return bad("post id");
  const id = i.platformPostId;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await send(ctx, { client }, o.session.user,
      { method: "DELETE", path: `2/tweets/${id}` });
    if (!r.ok) return r;
    return r.json.data?.deleted === true ? marketingOk()
      : marketingRefuse("platform-error", "X did not confirm it");
  });
}

async function talk(ctx: XCtx, client: string, op: string, i: {
  idempotencyKey: string; platform: unknown; words?: unknown;
  conversationId?: unknown; commentId?: unknown; action?: unknown;
}): Ans<object> {
  if (i.platform !== "x") return bad("platform");
  if (i.words !== undefined && !marketingIsPlainText(String(i.words))) {
    return bad("words that could hold a card number");
  }
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, op, i, (steps) =>
    answer(ctx, client, o.session, i, steps));
}

/** The writing operations offered. */
export function xWrites(ctx: XCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
    reply: gated((c, i: never) => talk(ctx, c, "reply", i)) as
      Writes["reply"],
    moderate: gated((c, i: never) => talk(ctx, c, "moderate", i)) as
      Writes["moderate"],
    listConversations: async (client, platform) => {
      if (platform !== "x") return marketingOk({ conversations: [] });
      const o = await openSession(ctx, client);
      return o.ok ? waiting(ctx, client, o.session) : o;
    },
  };
}
