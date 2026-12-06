// Small helpers the meter and billing share: ids made from a key,
// audit entries, and answers from other ports turned into ours.
import { createHash } from "node:crypto";
import type { MarketingAuditEntry } from "@payroll/contract";
import {
  marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingRefusal,
} from "../ports";

/** A UUID-shaped id made from parts: the same parts, the same id. */
export function marketingKeyedId(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("\u0000"))
    .digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The who of an audit entry. */
export type MarketingWho = MarketingAuditEntry["who"];

/** The agent the meter's own moves are written under. */
export const MARKETING_METER_ACTOR: MarketingWho = {
  kind: "agent", agent: "operations-manager",
};

/** Appends an audit entry now; says whether it was kept. */
export async function marketingAuditNow(
  ports: Pick<MarketingPorts, "clock" | "audit">, client: string,
  who: MarketingWho,
  kind: MarketingAuditEntry["kind"], refersTo: string[],
): Promise<MarketingRefusal<"audit-failed"> | null> {
  const now = await ports.clock.now();
  if (!now.ok) return marketingRefuse("audit-failed", "no clock");
  const r = await ports.audit.append(client,
    { who, at: now.instant, kind, refersTo });
  return r.ok ? null : marketingRefuse("audit-failed", r.message);
}

/** A refusal of any port, carried under a code of this service. */
export function marketingCarry<C extends string>(
  code: C, r: { message: string },
): MarketingRefusal<C> {
  return marketingRefuse(code, r.message);
}

/** The instant now, or a refusal. */
export async function marketingNow(
  ports: Pick<MarketingPorts, "clock">,
):
  Promise<MarketingAnswer<{ instant: string }, "no-clock">> {
  const r = await ports.clock.now();
  return r.ok ? r : marketingRefuse("no-clock", "the clock is down");
}
