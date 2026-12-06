// What a stored action carries: the payload's body and its contract
// hash, taken from records that exist, never from the agent's words.
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS,
  marketingPayloadHash,
} from "@payroll/contract";
import type {
  MarketingActionClassId, MarketingActionPayloadType,
} from "@payroll/contract";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
  type MarketingToolCode,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

/** A payload as the action stores it, and what it is about. */
export type MarketingBuilt = {
  type: MarketingActionPayloadType; ref: string; hash: string;
  platform?: string; item?: { type: "calendar-slot"; id: string };
  dueAt?: string; arabic: boolean;
};
type Ref = { artifact: string; version: number };
type Out = MarketingAnswer<{ built: MarketingBuilt }, MarketingToolCode>;

/** The payload type a class carries, or null. */
export function marketingPayloadType(id: MarketingActionClassId):
  MarketingActionPayloadType | null {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === id);
  if (c?.kind === "shown-to-client") return "report";
  return MARKETING_CLASS_PAYLOADS[id]?.[0]?.payload ?? null;
}

async function report(env: MarketingToolEnv, tx: MarketingStoreOps,
  ref: Ref): Promise<Out> {
  const { client } = env.run;
  const d = await tx.get(client, "document", `${ref.artifact}/${ref.version}`);
  if (!d.ok) return marketingToolNo("no-such-document", "no such document");
  const body = { type: "report", client, artifact: ref.artifact,
    version: ref.version };
  return marketingOk({ built: { type: "report", arabic:
    marketingCarriesArabic(JSON.stringify(d.record.body)),
    hash: marketingPayloadHash(
      "report", body), ref: marketingKeyedId("report", client,
      ref.artifact, String(ref.version)) } });
}

async function post(env: MarketingToolEnv, tx: MarketingStoreOps,
  ref: Ref): Promise<Out> {
  const l = await tx.list(env.run.client, "post", (p) => p.builtFrom.some(
    (b) => b.artifact === ref.artifact && b.version === ref.version));
  const p = l.ok ? l.records.map((r) => r.record).sort((a, b) =>
    b.dueAt.localeCompare(a.dueAt))[0] : undefined;
  if (!p) return marketingToolNo("no-payload", "no post is stored for it");
  return marketingOk({ built: { type: "post", ref: p.id,
    hash: marketingPayloadHash("post", p), platform: p.platform,
    dueAt: p.dueAt, arabic: marketingCarriesArabic(p.words ?? ""),
    item: { type: "calendar-slot", id: env.run.step.key ?? p.id } } });
}

// contract: missing. `release_request` carries no payload and names no
// record that holds one, so only a report (a document shown) and a post
// (a stored post built from the document) can be built from what exists.
/** Builds the payload of a class from the stored records `ref` names. */
export async function marketingBuildPayload(env: MarketingToolEnv,
  tx: MarketingStoreOps, classId: MarketingActionClassId,
  ref: Ref | undefined): Promise<Out> {
  const type = marketingPayloadType(classId);
  if (type === null || ref === undefined) {
    return marketingToolNo("no-payload", "this request names no payload");
  }
  if (type === "report") return report(env, tx, ref);
  if (type === "post") return post(env, tx, ref);
  return marketingToolNo("no-payload", `${type} payloads are not built`);
}
