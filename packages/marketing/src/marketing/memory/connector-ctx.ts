// What the demo platform holds, and the one pipeline every operation
// goes through: capability gate, link check, replay, scripted
// failure, then the act itself.
import { createHash } from "node:crypto";
import type {
  MarketingCampaignSpec, MarketingCapability, MarketingContentKind,
  MarketingOperation, MarketingPlatformCampaign, MarketingPlatformId,
  MarketingPost,
} from "@payroll/contract";
import {
  marketingHolds, marketingOk, marketingRefuse, MARKETING_WRITING_OPERATIONS,
  type MarketingAdapterCapability, type MarketingAnswer,
  type MarketingClock, type MarketingConnectorCode, type MarketingStore,
  type MarketingSecrets,
} from "../ports";

/** One line of the call log a test reads. Never holds a token. */
export type MarketingCallLog = {
  client: string; platform: string; op: string; key?: string;
  outcome: "acted" | "replayed" | "refused"; code?: string;
};

/** A failure to play on the next calls. */
export type MarketingScriptedFailure = {
  platform: MarketingPlatformId; op?: MarketingOperation;
  code: "rate-limited" | "token-lapsed" | "platform-error"; left: number;
};

/** The platform's own state. */
export type MarketingPlatformState = {
  posts: Map<string, { client: string; post: MarketingPost;
    state: "public" | "awaiting" | "removed"; platformPostId: string }>;
  campaigns: Map<string, { client: string; record: MarketingPlatformCampaign;
    spec: MarketingCampaignSpec; spent: number }>;
  audiences: Set<string>;
  conversations: Map<string, { client: string; platform: string;
    textData: string }>;
  limits: Map<string, string>;
  readData: Map<string, unknown>;
  failures: MarketingScriptedFailure[];
  memo: Map<string, { shape: string;
    done: Promise<MarketingAnswer<object, MarketingConnectorCode>> }>;
  seenEvents: Set<string>;
  boosts: Map<string, { client: string; spent: number; total: number }>;
  log: MarketingCallLog[];
  accounts: Map<string, { paymentMethodPresent: boolean;
    restricted: boolean }>;
};

/** What every operation needs. */
export type MarketingConnectorCtx = {
  store: MarketingStore; secrets: MarketingSecrets;
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  ids: () => string; state: MarketingPlatformState; callbackSecret: Buffer;
  maxAgeMs: number;
};

type Code = MarketingConnectorCode;
type Ctx = MarketingConnectorCtx;
type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;

/** A request to run through the pipeline. */
export type MarketingGate = {
  client: string; platform: MarketingPlatformId; op: MarketingOperation;
  kind?: MarketingContentKind; cap?: unknown; key?: string; shape?: string;
  label?: string;
};

type G = MarketingGate;

/** A short fingerprint of a request, to tell a replay from a clash. */
export function marketingShape(v: unknown): string {
  return createHash("sha256").update(JSON.stringify(v)).digest("hex");
}

/** The capability record that offers this operation, if any. */
export async function marketingOffered(
  ctx: Ctx, g: G,
): Promise<MarketingCapability | undefined> {
  const all = await ctx.store.list(g.client, "capability");
  if (!all.ok) return undefined;
  return all.records.map((r) => r.record).find((c) =>
    c.platform === g.platform && c.operation === g.op && c.offered
    && (g.kind === undefined || c.contentKind === undefined
      || c.contentKind === g.kind));
}

async function linked(ctx: Ctx, g: G): Ans<object> {
  const c = await ctx.store.get(g.client, "connection", g.platform);
  if (!c.ok) return marketingRefuse("not-linked", "no link to the platform");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the token has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "the platform is not linked");
  }
  const o = await ctx.secrets.open(g.client, c.record.secretRef, ctx.adapter);
  return o.ok ? marketingOk() : marketingRefuse("not-linked", "no token");
}

function scripted(ctx: Ctx, g: G) {
  const f = ctx.state.failures.find((x) => x.left > 0
    && x.platform === g.platform && (x.op === undefined || x.op === g.op));
  if (f) f.left -= 1;
  return f;
}

function note(ctx: Ctx, g: G, outcome: MarketingCallLog["outcome"],
  code?: string) {
  ctx.state.log.push({ client: g.client, platform: g.platform,
    op: g.label ?? g.op,
    ...(g.key ? { key: g.key } : {}), outcome, ...(code ? { code } : {}) });
}

function deny(ctx: Ctx, g: G, code: Code, message: string) {
  note(ctx, g, "refused", code);
  return marketingRefuse(code, message);
}

/** Runs one operation through the pipeline. A key is claimed before
 * the act, so calls made at the same moment with one key act once. */
export async function marketingRunOp<T extends object>(
  ctx: Ctx, g: G, act: () => Promise<MarketingAnswer<T, Code>>,
): Ans<T & { replayed?: boolean }> {
  const writes = MARKETING_WRITING_OPERATIONS.includes(g.op);
  if (writes && !marketingHolds(g.cap, "worker")) {
    return deny(ctx, g, "not-permitted", "the action worker alone writes");
  }
  if (!await marketingOffered(ctx, g)) {
    return deny(ctx, g, "operation-not-offered", "the platform does not "
      + "offer this operation");
  }
  const l = await linked(ctx, g);
  if (!l.ok) return deny(ctx, g, l.code, l.message);
  const slot = `${g.client}|${g.platform}|${g.op}|${g.key}`;
  const old = g.key ? ctx.state.memo.get(slot) : undefined;
  if (old) {
    if (old.shape !== g.shape) {
      return deny(ctx, g, "idempotency-conflict", "the key was used before");
    }
    const first = await old.done;
    if (!first.ok) return deny(ctx, g, first.code, first.message);
    note(ctx, g, "replayed");
    const { ok: _o, ...data } = first;
    return marketingOk({ ...data, replayed: true } as never);
  }
  const done = (async (): Promise<MarketingAnswer<object, Code>> => {
    const f = scripted(ctx, g);
    return f ? marketingRefuse(f.code, `the platform said ${f.code}`)
      : act();
  })();
  if (g.key) ctx.state.memo.set(slot, { shape: g.shape ?? "", done });
  const r = await done;
  if (!r.ok) {
    if (g.key && ctx.state.memo.get(slot)?.done === done) {
      ctx.state.memo.delete(slot);
    }
    return deny(ctx, g, r.code, r.message);
  }
  note(ctx, g, "acted");
  const { ok: _ok, ...data } = r;
  return marketingOk(writes ? { ...data, replayed: false } as never : r);
}
