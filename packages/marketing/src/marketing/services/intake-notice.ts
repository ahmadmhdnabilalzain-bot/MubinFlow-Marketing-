// Telling people, once: that a card number was left out of a file, and
// the audit entry for each attachment.
import type { MarketingSigner } from "@payroll/contract";
import { marketingAuditNow } from "./common";
import {
  marketingIntakeMaterialId, type MarketingIntakeKept,
} from "./intake-keep";
import type { MarketingIntakePorts } from "./intake-types";

/** The owners of a client that can be named. contract: missing. The
 * client's users are not stored anywhere (a `client-users` collection
 * is coming); the owner who set the switch, and a signer who is an
 * owner, are the ones known. */
async function owners(
  ports: MarketingIntakePorts, client: string, signer: MarketingSigner,
): Promise<string[]> {
  const sw = await ports.store.get(client, "switch", client);
  const ids = [
    ...(sw.ok && sw.record.changedBy.role === "client-owner"
      ? [sw.record.changedBy.userId] : []),
    ...(signer.role === "client-owner" ? [signer.userId] : []),
  ];
  return [...new Set(ids)];
}

/** Tells every known owner, once for each file, that card numbers
 * were left out; the operator when no owner is known. */
export async function marketingIntakeTellLeftOut(
  ports: MarketingIntakePorts, client: string, signer: MarketingSigner,
  kept: MarketingIntakeKept[],
): Promise<void> {
  const who = await owners(ports, client, signer);
  for (const k of kept) {
    if (k.leftOut === 0) continue;
    const id = marketingIntakeMaterialId(client, k.ref);
    const refersTo = ["passage-left-out", id];
    if (who.length === 0) {
      await ports.notify.put(client, { to: { kind: "operator" },
        kind: "operator-advice", refersTo,
        idempotencyKey: `left-out:${id}:operator` });
    }
    for (const userId of who) {
      await ports.notify.put(client, {
        to: { kind: "user", userId, role: "client-owner" },
        kind: "failure-notice", refersTo,
        idempotencyKey: `left-out:${id}:${userId}` });
    }
  }
}

/** One audit entry for each file kept, once for each file. */
export async function marketingIntakeAuditFiles(
  ports: MarketingIntakePorts, client: string, signer: MarketingSigner,
  kept: MarketingIntakeKept[],
): Promise<void> {
  for (const k of kept) {
    if (k.status === "refused") continue;
    const id = marketingIntakeMaterialId(client, k.ref);
    await marketingAuditNow(ports, client, { kind: "signer", signer },
      "setting", [id], `attach:${id}`);
  }
}
