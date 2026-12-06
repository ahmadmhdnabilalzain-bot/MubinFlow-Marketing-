// The flags that stand against an action, read with the flagger's own
// reader: the action itself and, for a reply, the incoming messages it
// answers. A flag that cannot be read counts as a flag that needs a
// person, so the action is not carried out on its old release.
import {
  MARKETING_NEVER, type MarketingAction, type MarketingNeverId,
} from "@payroll/contract";
import { marketingReadFlags } from "./flagger-store";
import type { MarketingWorkerDeps } from "./worker-tell";

/** The flags of an action, as the engine takes them. */
export type MarketingWorkerActionFlags =
  { id: MarketingNeverId; raisedAt: string }[];

// contract: missing. A flag the reader could not read has no never id of
// its own; the first one a client decides stands in for it.
const UNSURE = MARKETING_NEVER.find((n) => n.person === "client")!.id;

async function incoming(deps: MarketingWorkerDeps, a: MarketingAction) {
  if (a.payload.type !== "reply" && a.payload.type !== "moderate") return [];
  const body = await deps.store.get(a.client, "payload", a.payload.ref);
  if (!body.ok || !("conversation" in body.record.body)) return null;
  const conv = await deps.store.get(a.client, "conversation",
    body.record.body.conversation);
  return conv.ok ? conv.record.messages.filter((m) => m.direction === "in")
    .map((m) => ({ type: "incoming" as const, id: m.id })) : null;
}

/** The flags against one action; unreadable ones count as one. */
export async function marketingWorkerReadFlags(
  deps: MarketingWorkerDeps, a: MarketingAction, now: string,
): Promise<MarketingWorkerActionFlags> {
  const heard = await incoming(deps, a).catch(() => null);
  const read = heard === null ? { ok: false as const }
    : await marketingReadFlags(deps, a.client,
      [{ type: "action", id: a.id }, ...heard]).catch(() => ({
      ok: false as const }));
  return read.ok ? read.flags.map((f) => ({ id: f.id,
    raisedAt: f.raisedAt })) : [{ id: UNSURE, raisedAt: now }];
}
