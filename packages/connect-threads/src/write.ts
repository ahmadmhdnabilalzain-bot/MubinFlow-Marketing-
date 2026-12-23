// The writing operations offered: publish, and remove a post. Each
// takes the worker capability, which is checked first, and a key:
// acting once for each key is `once`. A post whose `dueAt` is still
// ahead is held: Threads' pages show no scheduling, so nothing is
// sent, and nothing is written to the ledger, until its time comes.
import { MarketingPost } from "@payroll/contract";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, nowMs, type Ans } from "./call";
import type { ThreadsCtx } from "./ctx";
import { once } from "./ledger";
import { plan } from "./plan";
import { threadsPublish } from "./publish";
import { openSession } from "./session";

/** The states a post holds once it is cleared to go out. */
const APPROVED: readonly string[] = ["ready", "scheduled", "publishing"];

type Writes = Pick<MarketingConnector, "publish" | "removePost">;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const KINDS = ["text", "image", "carousel", "short-video"];
const DEFAULT_SLACK_MS = 60_000;

const gated = <A extends { idempotencyKey: string }>(
  f: (client: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
    return f(client, i);
  };

/** A refusal, with no ledger entry, while the time has not come. */
async function held(ctx: ThreadsCtx, dueAt: string) {
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so nothing was sent");
  const due = Date.parse(dueAt);
  return due - now > (ctx.o.slackMs ?? DEFAULT_SLACK_MS)
    ? marketingRefuse("invalid-input", "held: Threads has no "
      + "scheduling, so nothing is sent before the time; repeat this "
      + `call at or after ${new Date(due).toISOString()}`)
    : marketingOk();
}

async function publish(ctx: ThreadsCtx, client: string,
  i: { idempotencyKey: string; post: unknown }): Ans<object> {
  const p = marketingParse(MarketingPost, i.post, "invalid-input");
  if (!p.ok) return p;
  const post = p.value;
  if (post.client !== client) return marketingRefuse("client-mismatch",
    "that post belongs to another client");
  if (!APPROVED.includes(post.state)) return marketingRefuse(
    "not-permitted", `a post in state "${post.state}" is not approved, `
    + "so it is not published");
  if (post.platform !== "threads") return marketingRefuse(
    "operation-not-offered", `${post.platform} is not published to here`);
  if (!KINDS.includes(post.kind)) return marketingRefuse(
    "operation-not-offered", "Threads' pages offer no "
    + `"${post.kind}" post`);
  if (post.words !== undefined && !marketingIsPlainText(post.words)) {
    return bad("words that could hold a card number");
  }
  const x = plan(post);
  if (typeof x === "string") return bad(x);
  const h = await held(ctx, post.dueAt);
  if (!h.ok) return h;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "publish", i, (steps) =>
    threadsPublish(ctx, client, o.session, post, x, steps));
}

async function removePost(ctx: ThreadsCtx, client: string, i: {
  idempotencyKey: string; platform: unknown; platformPostId: unknown;
}): Ans<object> {
  if (i.platform !== "threads") return bad("platform");
  if (!isId(i.platformPostId)) return bad("post id");
  const id = i.platformPostId;
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "removePost", i, async () => {
    const r = await send(ctx, { client }, o.session.user,
      { method: "DELETE", path: id });
    if (!r.ok) return r;
    return r.json.success === true || r.json.deleted === true
      ? marketingOk() : marketingRefuse("platform-error",
        "Threads did not confirm it");
  });
}

/** The writing operations offered. */
export function threadsWrites(ctx: ThreadsCtx): Writes {
  return {
    publish: gated((c, i: { idempotencyKey: string; post: unknown }) =>
      publish(ctx, c, i)) as Writes["publish"],
    removePost: gated((c, i: never) => removePost(ctx, c, i)) as
      Writes["removePost"],
  };
}
