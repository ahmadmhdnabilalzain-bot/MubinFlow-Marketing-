// The writing operations offered: publish a Pin, remove a Pin, create
// a board. Each takes the worker capability, which is checked first,
// and a key: acting once for each key is `once`.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import { PLATFORM, type PinCtx } from "./ctx";
import { createBoard } from "./boards";
import { once } from "./ledger";
import { plan } from "./plan";
import { heldFor, pinPublish } from "./publish";
import { openSession } from "./session";

const bad = (m: string) => marketingRefuse("invalid-input", m);

const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

async function publish(ctx: PinCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const raw = i.post as { platform?: unknown } | undefined;
  if (raw?.platform !== PLATFORM) return marketingRefuse(
    "operation-not-offered", `${String(raw?.platform)} is not published `
    + "to here");
  // the contract's platform list has no `pinterest` yet: the record is
  // checked against its schema with a listed id in that one place
  const p = marketingParse(MarketingPost, { ...raw, platform: "x" },
    "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const x = plan(post);
  if (typeof x === "string") return bad(x);
  const held = await heldFor(ctx, post);
  if (!held.ok) return marketingRefuse("rate-limited", held.message);
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    pinPublish(classed(ctx, post.rateClass, post.holds), client,
      o.session, x, steps));
}

async function removePost(ctx: PinCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== PLATFORM) return bad("platform");
  if (!isId(i.platformPostId)) return bad("post id");
  const id = i.platformPostId;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await send(ctx, { client }, o.session.user,
      { method: "DELETE", path: `pins/${id}` });
    return r.ok ? marketingOk() : r;
  });
}

/** The writing operations offered. */
export function pinWrites(ctx: PinCtx) {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)),
    removePost: gated((c, i: never) => removePost(ctx, c, i)),
    createBoard: gated((c, i: never) => createBoard(ctx, c, i)),
  };
}
