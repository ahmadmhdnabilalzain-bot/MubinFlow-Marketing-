// Who is acting: taken from the Identity port and the Clock, never
// from the input.
import {
  MarketingSigner as SignerShape, type MarketingRole, type MarketingSigner,
} from "@payroll/contract";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingNow } from "./common";
import {
  MARKETING_ACT_CODES, marketingActRefuse, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

const IDENTITY: readonly string[] = ["not-signed-in", "not-this-client",
  "wrong-role", "agent-not-signer"];

/** The signed-in person for this client, of one of these roles, and
 * the instant now. */
export async function marketingSeat(
  ports: Pick<MarketingActPorts, "identity" | "clock">,
  session: string, client: string, roles: readonly MarketingRole[],
): Promise<MarketingActAnswer<{ signer: MarketingSigner;
  now: string }>> {
  const who = await ports.identity.require(session, client, roles);
  if (who?.ok === false && IDENTITY.includes(who.code)) {
    return marketingActRefuse(who.code, String(who.message));
  }
  if (who?.ok !== true || !SignerShape.safeParse(who.signer).success) {
    return marketingActRefuse("internal-error",
      "identity returned no signer for this session");
  }
  const now = await marketingNow(ports);
  return now.ok ? marketingOk({ signer: who.signer, now: now.instant })
    : marketingActRefuse("no-clock", now.message);
}

/** Writes one audit entry for a signer, once for its key. A failure is
 * a refusal: the caller says the entry is missing. */
export async function marketingAuditSigner(
  ports: Pick<MarketingActPorts, "audit">, client: string,
  signer: MarketingSigner, at: string,
  kind: "release" | "move" | "switch" | "setting" | "charge",
  refersTo: string[], key: string,
): Promise<MarketingActAnswer<object>> {
  const r = await ports.audit.append(client, { who: { kind: "signer",
    signer }, at, kind, refersTo, idempotencyKey: key });
  return r.ok ? marketingOk()
    : marketingActRefuse("audit-failed", r.message);
}

/** A transaction whose answer is checked: a junk answer, or a code
 * of no list of ours, becomes a refusal of ours. */
export async function marketingTx(
  store: Pick<MarketingStore, "transaction">, client: string,
  step: Parameters<MarketingStore["transaction"]>[1],
): Promise<MarketingActAnswer<object>> {
  const r = await store.transaction(client, step) as unknown as
    { ok?: unknown; code?: unknown; message?: unknown };
  if (r?.ok === true) return r as MarketingActAnswer<object>;
  const known = typeof r?.code === "string"
    && (MARKETING_ACT_CODES as readonly string[]).includes(r.code);
  return marketingActRefuse(known ? r.code as never : "store-failed",
    typeof r?.message === "string" ? r.message
      : "the store refused and said no reason");
}
