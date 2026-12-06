// Who is acting: taken from the Identity port and the Clock, never
// from the input.
import type { MarketingRole, MarketingSigner } from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingNow } from "./common";
import {
  marketingActRefuse, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

/** The signed-in person for this client, of one of these roles, and
 * the instant now. */
export async function marketingSeat(
  ports: Pick<MarketingActPorts, "identity" | "clock">,
  session: string, client: string, roles: readonly MarketingRole[],
): Promise<MarketingActAnswer<{ signer: MarketingSigner;
  now: string }>> {
  const who = await ports.identity.require(session, client, roles);
  if (!who.ok) return marketingActRefuse(who.code, who.message);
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
