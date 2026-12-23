// The writing operations Snapchat's pages let this connector offer:
// publish a Spotlight, a Story or a Saved Story, and remove a
// Spotlight or a Saved Story. Each takes the worker capability, which
// is checked first, and a key: acting once for each key is `once`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingParse,
  marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { SnapCtx } from "./ctx";
import { once } from "./ledger";
import { planOf } from "./plan";
import { snapPublish, snapRemove } from "./publish";
import { clockMs, noClock, openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

async function publish(ctx: SnapCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== "snapchat") return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const nowAt = await clockMs(ctx);
  if (nowAt === undefined) return noClock();
  const plan = planOf(post, nowAt);
  if ("refuse" in plan) return marketingRefuse(plan.code ?? "invalid-input",
    `Snapchat: ${plan.refuse}`);
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    snapPublish(ctx, client, post, plan, steps));
}

/** The writing operations offered. */
export function snapWrites(ctx: SnapCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated(async (c, i: { idempotencyKey: string;
      platform?: unknown; platformPostId?: unknown }) => {
      const id = i.platformPostId;
      if (i.platform !== "snapchat" || typeof id !== "string"
        || id.length > 200) return bad("platform or post id");
      return once(ctx, c, i.idempotencyKey, "removePost", i,
        () => snapRemove(ctx, c, id));
    }) as Writes["removePost"],
  };
}
