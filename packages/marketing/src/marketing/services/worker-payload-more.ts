// The payloads that act on something that exists: taking a post down,
// moderating a comment, replying, changing a campaign and raising its
// total. Each is stored under the action's `ref`, read back, and tied
// to the records it names. Outside words (a conversation) are only
// ever looked up by id here, never copied anywhere an agent reads.
import {
  MarketingCampaignSpec, type MarketingAction, type MarketingConversation,
  type MarketingPayloadBody, type MarketingPost,
} from "@payroll/contract";
import { marketingFils, marketingMoneyOf } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import type {
  MarketingPayloadCode, MarketingWorkerPayload,
} from "./worker-payload";

type Out = { payload: MarketingWorkerPayload }
  | { ok: false; code: MarketingPayloadCode; message: string };
const no = (code: MarketingPayloadCode, message: string): Out =>
  ({ ok: false, code, message });

type Body<T extends string> = Extract<MarketingPayloadBody, { type: T }>;

/** The stored body of an action, if it is the type the action says. */
async function bodyOf(store: MarketingStore, a: MarketingAction) {
  const r = await store.get(a.client, "payload", a.payload.ref);
  return r.ok && r.record.body.type === a.payload.type
    ? r.record.body : undefined;
}

async function removal(store: MarketingStore, a: MarketingAction,
  body: Body<"remove-post">): Promise<Out> {
  const g = await store.get(a.client, "post", body.post);
  if (!g.ok) return no("payload-unreadable", "the post is not stored");
  const post: MarketingPost = g.record;
  const pid = post.platformPostId;
  if (post.platform !== a.platform || !pid
    || pid !== body.platformPostIdData) {
    return no("payload-mismatch", "the post is not the one named");
  }
  return { payload: { op: "removePost", post, platformPostId: pid, body } };
}

async function talk(store: MarketingStore, a: MarketingAction,
  body: Body<"reply"> | Body<"moderate">): Promise<Out> {
  const g = await store.get(a.client, "conversation", body.conversation);
  if (!g.ok) return no("payload-unreadable", "no such conversation");
  const conv: MarketingConversation = g.record;
  const said = a.item?.type === "reply-class"
    && a.item.id === body.replyClass;
  if (conv.platform !== a.platform || !said) {
    return no("payload-mismatch", "the conversation or class differs");
  }
  if (body.type === "reply") {
    return { payload: { op: "reply", platform: conv.platform,
      conversationId: conv.id, words: body.words, body } };
  }
  const known = conv.messages.some((m) => m.id === body.message
    && m.direction === "in");
  return known ? { payload: { op: "moderate", platform: conv.platform,
    commentId: body.message, how: body.how, body } }
    : no("payload-mismatch", "the message is not in the conversation");
}

async function campaignOf(store: MarketingStore, a: MarketingAction,
  id: string) {
  const c = await store.get(a.client, "platform-campaign", id);
  if (!c.ok || c.record.platform !== a.platform) return undefined;
  const s = await store.get(a.client, "campaign-spec", c.record.spec);
  return s.ok ? { campaign: c.record, spec: s.record } : undefined;
}

/** The stored spec with the changes, and nothing that sets the total,
 * the status or the objective may differ from what is stored. */
function changed(spec: MarketingCampaignSpec,
  body: Body<"update-campaign">): MarketingCampaignSpec | undefined {
  const { name: _n, ...rest } = body.changes;
  const next = MarketingCampaignSpec.safeParse({ ...spec,
    common: { ...spec.common, ...rest } });
  const same = next.success && next.data.common.total === spec.common.total
    && next.data.common.objective === spec.common.objective
    && next.data.statusAtCreation === spec.statusAtCreation;
  return same ? next.data : undefined;
}

async function update(store: MarketingStore, a: MarketingAction,
  body: Body<"update-campaign">): Promise<Out> {
  const c = await campaignOf(store, a, body.campaign);
  if (!c) return no("payload-unreadable", "the campaign is not stored");
  const spec = changed(c.spec, body);
  return spec ? { payload: { op: "updateCampaign",
    campaign: c.campaign, spec, body } }
    : no("payload-mismatch", "a change would touch total, status or goal");
}

async function raise(store: MarketingStore, a: MarketingAction,
  body: Body<"raise-campaign-total">): Promise<Out> {
  const c = await campaignOf(store, a, body.campaign);
  if (!c) return no("payload-unreadable", "the campaign is not stored");
  const [was, now] = [marketingFils(c.campaign.total),
    marketingFils(body.newTotal)];
  const diff = was !== null && now !== null && now > was
    ? marketingMoneyOf(now - was) : null;
  if (!c.campaign.totalEnforced || diff === null) {
    return no("payload-mismatch", "no enforced total to raise");
  }
  return { payload: { op: "raiseTotal", campaign: c.campaign,
    total: body.newTotal, diff, body } };
}

/** Reads one of the five payload types that act on what exists. */
export async function marketingWorkerMorePayload(
  store: MarketingStore, a: MarketingAction,
): Promise<Out> {
  const body = await bodyOf(store, a);
  if (!body) return no("payload-unreadable", "no stored body");
  if (body.type === "remove-post") return removal(store, a, body);
  if (body.type === "update-campaign") return update(store, a, body);
  if (body.type === "raise-campaign-total") return raise(store, a, body);
  if (body.type === "reply" || body.type === "moderate") {
    return talk(store, a, body);
  }
  return no("payload-not-carried",
    `the worker does not carry ${a.payload.type}`);
}

