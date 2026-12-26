// A hand-over under a doubt holds every task of the receiver that would
// hand in on it, until the talk is confirmed.
import type { MarketingTask } from "@payroll/contract";
import {
  marketingTalkDue, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingKept } from "./talks-read";

const NOTE = "waiting for hand-over ";

export const marketingQuestioned = (t: MarketingTalk) =>
  t.state !== "confirmed" && t.turns.some((x) => x.kind === "again");

/** Blocks the task until the talks named are confirmed. */
export async function marketingHandOverHold(ops: MarketingStoreOps,
  client: string, id: string, talks: readonly string[], now: string) {
  // unread: counted, and told after three; the hand-in is refused anyway
  const got = await marketingKept(ops, client, "task", id);
  if (got.is !== "found"
    || !["queued", "running"].includes(got.record.state)) return;
  await ops.replace(client, "task", { ...got.record, state: "blocked",
    blockedReason: "consult", blockedAt: now,
    blockedNote: NOTE + talks.join(" ") }, got.version);
}

async function allConfirmed(ops: MarketingStoreOps, client: string,
  note: string, closing: string) {
  for (const id of note.slice(NOTE.length).split(" ")) {
    if (id === closing) continue;
    const t = await ops.get(client, "consult", id);
    if (!t.ok || t.record.state !== "confirmed"
      || marketingTalkDue(t.record)) return false;
  }
  return true;
}

/** A hand-over talk is confirmed, and nothing ruled is still owed: the
 * tasks it held run again. */
export async function marketingHandOverFree(ops: MarketingStoreOps,
  t: MarketingTalk): Promise<boolean> {
  if (marketingTalkDue(t)) return true;
  const l = await ops.list(t.client, "task", (x: MarketingTask) =>
    x.agent === t.asker && x.state === "blocked"
    && (x.blockedNote ?? "").startsWith(NOTE)
    && x.blockedNote!.includes(t.id));
  if (!l.ok) return false;
  for (const { record, version } of l.records) {
    if (!await allConfirmed(ops, t.client, record.blockedNote!, t.id)) {
      continue;
    }
    const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
      = record;
    const w = await ops.replace(t.client, "task",
      { ...rest, state: "queued" }, version);
    if (!w.ok) return false;
  }
  return true;
}
