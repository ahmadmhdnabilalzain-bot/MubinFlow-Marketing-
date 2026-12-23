// The writing operation TikTok's pages offer: publish. Each call takes
// the worker capability, which is checked first, and a key: acting
// once for each key is `once`. Everything else that writes is refused
// by the connector's index, with the reason from `pages.ts`.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingParse,
  marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";
import { once } from "./ledger";
import { planOf } from "./plan";
import { tiktokPublish } from "./publish";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function publish(ctx: TtCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== "tiktok") return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const plan = planOf(post);
  if (typeof plan === "string") return bad(`post: ${plan}`);
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    tiktokPublish(ctx, client, o.session, post, plan, steps));
}

/** The writing operation offered. */
export function tiktokWrites(ctx: TtCtx): Writes {
  return {
    publish: (async (cap: unknown, client: string,
      i: { idempotencyKey: string; post: unknown }) => {
      if (!marketingHolds(cap, "worker")) return marketingRefuse(
        "not-permitted", "the action worker alone writes");
      if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
      return publish(ctx, client, i);
    }) as Writes["publish"],
  };
}
