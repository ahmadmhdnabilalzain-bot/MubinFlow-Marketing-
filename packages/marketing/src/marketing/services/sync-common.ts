// The small things every part of Sync uses: the door, the owner of a
// client, a notice told once, an audit entry written once.
import type { z } from "zod";
import { marketingDoor, marketingKeyedId } from "./common";
import { marketingRefuse, type MarketingPorts } from "../ports";
import type { MarketingSyncAnswer, MarketingSyncPorts } from "./sync-types";

/** The agent Sync's own moves are written under. */
export const MARKETING_SYNC_ACTOR = {
  kind: "agent", agent: "operations-manager" } as const;

/** Parses an input at the door, with Sync's own codes. */
export function syncDoor<S extends z.ZodType>(schema: S, input: unknown):
  MarketingSyncAnswer<{ value: z.infer<S> }> {
  let copy: unknown;
  try { copy = structuredClone(input); } catch {
    return marketingRefuse("bad-input", "the input cannot be read");
  }
  return marketingDoor(schema, copy);
}

/** A key of words and a short hash of its parts: the same parts, the
 * same key, and always a key the Notify and Audit ports accept. */
export function syncKey(kind: string, ...parts: string[]): string {
  return `sync-${kind}-${marketingKeyedId(kind, ...parts)}`;
}

/** The instant now, or null. */
export async function syncNow(p: Pick<MarketingPorts, "clock">):
  Promise<string | null> {
  const r = await p.clock.now();
  return r.ok ? r.instant : null;
}

/** The Gulf date today, or null. */
export async function syncToday(p: Pick<MarketingPorts, "clock">):
  Promise<string | null> {
  const r = await p.clock.localDate();
  return r.ok ? r.date : null;
}

/** The client owner to tell: the one named, whoever approved the last
 * plan, or whoever signed the terms; null when none is known. */
export async function syncOwner(
  p: Pick<MarketingSyncPorts, "store">, client: string, named?: string,
): Promise<string | null> {
  if (named) return named;
  const l = await p.store.list(client, "plan-approval");
  const last = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.approvedAt.localeCompare(b.approvedAt)).pop() : null;
  if (last) return last.approvedBy.userId;
  const t = await p.store.list(client, "terms");
  return t.ok ? t.records[0]?.record.by.userId ?? null : null;
}

/** Tells the operator once. */
export async function syncTellOperator(
  p: Pick<MarketingSyncPorts, "notify">, client: string, refersTo: string[],
  key: string,
): Promise<void> {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo, idempotencyKey: key });
}

/** Tells the client owner once, when one is known. */
export async function syncTellOwner(
  p: Pick<MarketingSyncPorts, "notify" | "store">, client: string,
  named: string | undefined, refersTo: string[], key: string,
): Promise<void> {
  const userId = await syncOwner(p, client, named);
  if (!userId) return;
  await p.notify.put(client, { to: { kind: "user", userId,
    role: "client-owner" }, kind: "failure-notice", refersTo,
  idempotencyKey: key });
}

/** Writes an audit entry once for a key; says if it could not. */
export async function syncAudit(
  p: Pick<MarketingSyncPorts, "audit" | "clock">, client: string,
  kind: "move" | "action" | "link" | "setting", refersTo: string[],
  key: string,
): Promise<boolean> {
  const at = await syncNow(p);
  if (!at) return false;
  const r = await p.audit.append(client, { who: MARKETING_SYNC_ACTOR, at,
    kind, refersTo, idempotencyKey: key });
  return r.ok;
}
