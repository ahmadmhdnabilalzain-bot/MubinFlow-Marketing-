// "Settled" on a held task's row gives its maker one run more, on the
// same task; the row rises again if that run hands nothing in.
import type { MarketingStoreOps } from "../ports";

export const MARKETING_HELD = "held ";

/** Runs allowed past the retries, by the manager's settling. */
export async function marketingHeldMore(tx: MarketingStoreOps,
  client: string, task: string): Promise<number> {
  const row = await tx.get(client, "alarm",
    `talk-held/${MARKETING_HELD}${task}`);
  return row.ok ? row.record.goOns ?? 0 : 0;
}

/** The held task waits to be run again. False where it is not held. */
export async function marketingHeldQueued(tx: MarketingStoreOps,
  client: string, subject: string): Promise<boolean> {
  const got = await tx.get(client, "task",
    subject.slice(MARKETING_HELD.length));
  if (!got.ok || got.record.state !== "blocked") return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...task }
    = got.record;
  const w = await tx.replace(client, "task", { ...task, state: "queued" },
    got.version);
  return w.ok;
}

/** A row settled earlier opens again: the task is held once more. */
export async function marketingHeldReopened(tx: MarketingStoreOps,
  client: string, task: string): Promise<void> {
  const row = await tx.get(client, "alarm",
    `talk-held/${MARKETING_HELD}${task}`);
  if (!row.ok || !row.record.closedAt) return;
  const { closedAt: _c, answer: _a, ...open } = row.record;
  const w = await tx.replace(client, "alarm", open, row.version);
  if (!w.ok) throw new Error(`the row could not open: ${w.message}`);
}
