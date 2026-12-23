// The writing operations the Meta connector offers: publish, remove a
// Facebook post, reply to a comment and moderate it, and list the
// comments waiting. Each takes the worker capability, which is
// checked first, and a key: acting once for each key is `once`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { moderateOn, replyTo, commentOf, waiting } from "./comments";
import type { MetaCtx } from "./ctx";
import { fbPublish } from "./fb-publish";
import { send, type Ans } from "./graph";
import { igPublish } from "./ig-publish";
import { once, sendOnce } from "./ledger";
import { extrasOf } from "./plan";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost" | "reply"
  | "moderate" | "listConversations">;
type Plat = "instagram" | "facebook";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const mine = (p: unknown): p is Plat => p === "instagram"
  || p === "facebook";
const FB_POST = /^\d{1,30}_\d{1,30}$|^\d{1,30}$/;

/** Wraps an operation: the worker capability, then the key. */
const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

async function publish(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (!mine(post.platform)) return marketingRefuse("operation-not-offered",
    `${post.platform} is not published to here`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const plat = post.platform;
  const x = extrasOf(post, plat);
  if (typeof x === "string") return bad(`platform field ${x}`);
  const o = await openSession(ctx, client, post.platform);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, async (steps) => {
    const r = post.platform === "instagram"
      ? await igPublish(ctx, client, o.session, post, x, steps)
      : await fbPublish(ctx, client, o.session, post, x, steps);
    if (r.ok) await noted(ctx, client, plat, r.platformPostId);
    return r;
  });
}

/** Notes that this connector published a post, so that it alone is
 * removed by an id it recorded. */
async function noted(ctx: MetaCtx, client: string, platform: Plat,
  id: string) {
  await ctx.ledger.put(client, `published:${id}`, { shape: "",
    op: "published", steps: { platform } });
}

async function removePost(ctx: MetaCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform === "instagram") return marketingRefuse(
    "operation-not-offered", "Meta's Instagram pages offer no way to "
    + "remove a published post through the API");
  if (i.platform !== "facebook") return bad("platform");
  const id = i.platformPostId;
  if (typeof id !== "string" || !FB_POST.test(id)) return bad("post id");
  const known = await ctx.ledger.get(client, `published:${id}`);
  if (known?.steps.platform !== "facebook") return marketingRefuse(
    "not-found", "this connector did not publish that post for this "
    + "client");
  const o = await openSession(ctx, client, "facebook");
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await send(ctx, { client, platform: "facebook" },
      o.session.pageToken, { method: "DELETE", path: id });
    if (!r.ok) return r;
    return r.json.success === true ? marketingOk()
      : marketingRefuse("platform-error", "Meta did not confirm it");
  });
}

async function talk(ctx: MetaCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; words?: unknown;
  conversationId?: unknown; commentId?: unknown; action?: unknown;
}): Ans<object> {
  if (!mine(i.platform)) return bad("platform");
  const reply = i.action === undefined;
  if (reply && !(typeof i.words === "string" && i.words.trim().length > 0
    && i.words.length <= 2000 && marketingIsPlainText(i.words))) {
    return bad("words");
  }
  if (!reply && !["hide", "delete", "report"].includes(String(i.action))) {
    return bad("action");
  }
  const c = await commentOf(ctx, client, i.platform,
    reply ? i.conversationId : i.commentId);
  if (!c.ok) return c;
  const o = await openSession(ctx, client, i.platform);
  if (!o.ok) return o;
  const p = i.platform;
  return once(ctx, client, i.idempotencyKey, reply ? "reply" : "moderate",
    i, async (steps) => reply ? sendOnce(steps, "reply", () => replyTo(
      ctx, client, o.session, p, c.comment, String(i.words)))
      : moderateOn(ctx, client, o.session, p, c.comment,
        i.action as "hide"));
}

/** The writing operations offered. */
export function metaWrites(ctx: MetaCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
    reply: gated((c, i: never) => talk(ctx, c, i)) as Writes["reply"],
    moderate: gated((c, i: never) => talk(ctx, c, i)) as
      Writes["moderate"],
    listConversations: async (client, platform) => {
      if (!mine(platform)) return marketingOk({ conversations: [] });
      const o = await openSession(ctx, client, platform);
      return o.ok ? waiting(ctx, client, o.session, platform) : o;
    },
  };
}
