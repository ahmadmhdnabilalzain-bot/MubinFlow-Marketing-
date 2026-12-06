// What an action points at, read back from the Store and checked
// against the hash a person released. A payload that cannot be read,
// or that no longer matches its hash, is never carried out.
import { createHash } from "node:crypto";
import type {
  MarketingAction, MarketingAudienceSpec, MarketingCampaignSpec,
  MarketingPlatformCampaign, MarketingPost,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** Canonical JSON: keys in order, so one record has one hash. */
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") {
    const keys = Object.keys(v).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${
      canonical((v as Record<string, unknown>)[k])}`).join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}

/** The hash of what an action would do: its type and its body. */
// contract: missing. The contract says a payload has a hash but not
// how it is made; this is the form the worker checks.
export function marketingPayloadHash(type: string, body: unknown): string {
  return createHash("sha256").update(canonical([type, body])).digest("hex");
}

/** What the connector is asked to do, once the payload is read. */
export type MarketingWorkerPayload =
  | { op: "publish"; post: MarketingPost; body: unknown }
  | { op: "createCampaign"; spec: MarketingCampaignSpec; body: unknown }
  | { op: "createAudience"; audience: MarketingAudienceSpec;
    body: unknown }
  | { op: "activate" | "pause"; campaign: MarketingPlatformCampaign;
    body: unknown }
  | { op: "boost"; post: MarketingPost; platformPostId: string;
    amount: string; body: unknown }
  | { op: "setAccountLimit"; amount: string; body: unknown };

/** Why a payload was not read. */
export type MarketingPayloadCode =
  | "payload-unreadable" | "payload-changed" | "payload-mismatch"
  | "payload-not-carried";

type Read = { ok: true; payload: MarketingWorkerPayload }
  | { ok: false; code: MarketingPayloadCode; message: string };
const no = (code: MarketingPayloadCode, message: string): Read =>
  ({ ok: false, code, message });

function volatile(post: MarketingPost) {
  const { state: _s, platformPostId: _p, ...rest } = post;
  return rest;
}

function identity(c: MarketingPlatformCampaign) {
  const { state: _s, total: _t, totalEnforced: _e, ...rest } = c;
  return rest;
}

async function get(store: MarketingStore, a: MarketingAction,
  collection: "post" | "campaign-spec" | "audience-spec"
  | "platform-campaign") {
  const r = await store.get(a.client, collection, a.payload.ref);
  return r.ok ? r.record : undefined;
}

type Made = { payload: MarketingWorkerPayload } | Read;

async function made(store: MarketingStore, a: MarketingAction):
Promise<Made> {
  const t = a.payload.type;
  if (t === "post" || t === "boost") {
    const post = await get(store, a, "post") as MarketingPost | undefined;
    if (!post) return no("payload-unreadable", "the post is not stored");
    if (t === "post" && post.platform !== a.platform) {
      return no("payload-mismatch", "the post is for another platform");
    }
    if (t === "post") {
      return { payload: { op: "publish", post, body: volatile(post) } };
    }
    const pid = post.platformPostId;
    if (!pid || a.amount === undefined) {
      return no("payload-mismatch", "a boost needs a public post");
    }
    const body = { post: post.id, platformPostId: pid, amount: a.amount };
    return { payload: { op: "boost", post, platformPostId: pid,
      amount: a.amount, body } };
  }
  return madeOther(store, a);
}

async function madeOther(store: MarketingStore, a: MarketingAction):
Promise<Made> {
  const t = a.payload.type;
  if (t === "campaign") {
    const spec = await get(store, a, "campaign-spec") as
      MarketingCampaignSpec | undefined;
    if (!spec) return no("payload-unreadable", "no campaign spec");
    if (spec.platform.platform !== a.platform) {
      return no("payload-mismatch", "the spec is for another platform");
    }
    return { payload: { op: "createCampaign", spec, body: spec } };
  }
  if (t === "audience") {
    const audience = await get(store, a, "audience-spec") as
      MarketingAudienceSpec | undefined;
    if (!audience) return no("payload-unreadable", "no audience spec");
    return { payload: { op: "createAudience", audience, body: audience } };
  }
  return madeCampaign(store, a);
}

async function madeCampaign(store: MarketingStore, a: MarketingAction):
Promise<Made> {
  const t = a.payload.type;
  if (t === "account-limit") {
    if (a.amount === undefined || !a.platform) {
      return no("payload-mismatch", "a limit names a platform and amount");
    }
    const body = { platform: a.platform, amount: a.amount };
    return { payload: { op: "setAccountLimit", amount: a.amount, body } };
  }
  if (t !== "activate" && t !== "pause") {
    // contract: missing. A reply's words and conversation have no
    // stored record, and a charge is Billing's, a report is not a
    // platform call: the worker carries out none of them.
    return no("payload-not-carried", `the worker does not carry ${t}`);
  }
  const c = await get(store, a, "platform-campaign") as
    MarketingPlatformCampaign | undefined;
  if (!c) return no("payload-unreadable", "the campaign is not stored");
  const own = a.item?.type === "campaign" && a.item.id === c.id
    && c.platform === a.platform;
  if (!own) return no("payload-mismatch", "the action names another campaign");
  return { payload: { op: t, campaign: c, body: identity(c) } };
}

/** Reads what an action points at and checks it against its hash. */
export async function marketingWorkerPayload(
  store: MarketingStore, a: MarketingAction,
): Promise<Read> {
  const m = await made(store, a);
  if ("ok" in m) return m;
  const hash = marketingPayloadHash(a.payload.type, m.payload.body);
  return hash === a.payload.hash ? { ok: true, payload: m.payload }
    : no("payload-changed", "the payload is not the one released");
}
