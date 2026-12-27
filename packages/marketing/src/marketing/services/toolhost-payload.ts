// What a stored action carries: the payload's body and its contract
// hash, taken from what the request gives or from records that exist,
// never from an agent's claim about a hash.
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS, marketingPayloadHash,
  type MarketingActionClassId, type MarketingActionPayloadType,
  type MarketingPayloadBody, type MarketingReleaseRequestInput,
} from "@payroll/contract";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
  type MarketingToolCode,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingFindDoc, marketingRunAt } from "./toolhost-moves";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

/** A payload as the action stores it, and what it is about. */
export type MarketingBuilt = {
  type: MarketingActionPayloadType; ref: string; hash: string;
  platform?: string; item?: { type: "calendar-slot" | "campaign"
    | "reply-class"; id: string }; dueAt?: string; arabic: boolean;
  body?: MarketingPayloadBody;
};
type Input = MarketingReleaseRequestInput;
type Out = MarketingAnswer<{ built: MarketingBuilt }, MarketingToolCode>;
const no = (m: string) => marketingToolNo("no-payload", m);

/** The payload type a class carries when none is given, or null. */
export function marketingPayloadType(id: MarketingActionClassId):
  MarketingActionPayloadType | null {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === id);
  if (c?.kind === "shown-to-client") return "report";
  return MARKETING_CLASS_PAYLOADS[id]?.[0]?.payload ?? null;
}

async function report(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: Input): Promise<Out> {
  const { client, step } = env.run;
  if (i.ref === undefined) return no("this request names no document");
  const d = await marketingFindDoc(tx, client, i.ref,
    marketingRunAt(env.run));
  if (!d) return marketingToolNo("no-such-document", "none stored");
  const body = { type: "report", client, artifact: i.ref.artifact,
    version: i.ref.version };
  return marketingOk({ built: { type: "report", arabic:
    marketingCarriesArabic(JSON.stringify(d.record.body)),
  hash: marketingPayloadHash("report", body), ref: marketingKeyedId(
    "report", client, i.ref.artifact, String(i.ref.version),
    d.record.key ?? "-") } });
}

async function post(env: MarketingToolEnv, tx: MarketingStoreOps,
  id: string): Promise<Out> {
  const g = await tx.get(env.run.client, "post", id);
  if (!g.ok) return no("no such post is stored");
  const p = g.record;
  const named = p.builtFrom.some((b) => b.artifact === env.run.step.artifact);
  if (!named) return marketingToolNo("not-your-step",
    "this step does not call for that post");
  return marketingOk({ built: { type: "post", ref: p.id,
    hash: marketingPayloadHash("post", p), platform: p.platform,
    dueAt: p.dueAt, arabic: marketingCarriesArabic(p.words ?? ""),
    item: { type: "calendar-slot", id: env.run.step.key ?? p.id } } });
}

/** The platform and item a payload body is about, from the record it
 * names: a post, a conversation or a campaign of this client. */
async function aboutOf(tx: MarketingStoreOps, client: string,
  b: MarketingPayloadBody) {
  if (b.type === "remove-post") {
    const g = await tx.get(client, "post", b.post);
    return g.ok ? { platform: g.record.platform } : null;
  }
  if (b.type === "moderate" || b.type === "reply") {
    const g = await tx.get(client, "conversation", b.conversation);
    return g.ok ? { platform: g.record.platform, item: {
      type: "reply-class" as const, id: b.replyClass } } : null;
  }
  return aboutOther(tx, client, b);
}

type About = { platform: string; item?: MarketingBuilt["item"] } | null;

async function aboutOther(tx: MarketingStoreOps, client: string,
  b: MarketingPayloadBody): Promise<About> {
  if (b.type === "boost" || b.type === "account-limit") {
    return { platform: b.platform };
  }
  if (b.type === "campaign" || b.type === "audience") {
    const key = b.spec;
    if (b.type === "audience") {
      const a = await tx.get(client, "audience-spec", key);
      return a.ok ? { platform: String(a.record.platform) } : null;
    }
    const c = await tx.get(client, "campaign-spec", key);
    return c.ok ? { platform: c.record.platform.platform,
      item: { type: "campaign" as const, id: key } } : null;
  }
  const id = b.type === "pause" ? (b.target.kind === "campaign"
    ? b.target.id : null) : b.type === "activate"
    || b.type === "update-campaign" || b.type === "raise-campaign-total"
    ? b.campaign : null;
  if (id === null) return null;
  const g = await tx.get(client, "platform-campaign", id);
  return g.ok ? { platform: g.record.platform,
    item: { type: "campaign" as const, id } } : null;
}

async function body(env: MarketingToolEnv, tx: MarketingStoreOps,
  b: MarketingPayloadBody): Promise<Out> {
  const about = await aboutOf(tx, env.run.client, b);
  if (about === null) return no("the record it names is not stored");
  const hash = marketingPayloadHash(b.type, b);
  return marketingOk({ built: { type: b.type, hash, body: b,
    ref: marketingKeyedId("payload", env.run.client, hash),
    platform: about.platform, ...(about.item === undefined ? {}
      : { item: about.item }),
    arabic: marketingCarriesArabic(JSON.stringify(b)) } });
}

/** Builds the payload of a request: the body given, the post named, or
 * the document shown. A type its class may not carry is refused. */
export async function marketingBuildPayload(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: Input): Promise<Out> {
  const carried = (MARKETING_CLASS_PAYLOADS[i.action] ?? [])
    .map((c) => c.payload);
  if (i.payload !== undefined) {
    return carried.includes(i.payload.type) ? body(env, tx, i.payload)
      : no(`${i.action} cannot carry a ${i.payload.type}`);
  }
  if (i.post !== undefined) {
    return carried.includes("post") ? post(env, tx, i.post)
      : no(`${i.action} carries no post`);
  }
  return marketingPayloadType(i.action) === "report" ? report(env, tx, i)
    : no("this request names no payload");
}

