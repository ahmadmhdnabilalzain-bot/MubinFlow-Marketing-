// Batches: at level 1 the client releases finished posts together,
// each against its own hash, all or none.
import { MarketingBatch, type MarketingSigner } from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingAsked, marketingJudge } from "./queue-judge";
import { marketingReleaseStep } from "./queue-release";
import {
  marketingActRefuse, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

// contract: missing. The most actions in one batch, until an operator
// setting gives it.
/** The most actions one batch holds. */
export const MARKETING_BATCH_MAX = 50;
type Ports = Pick<MarketingActPorts, "clock">;
const OPEN = ["stored", "held"];

const dayOf = (t: string) => t.slice(0, 10);

/** The posts due in the window that wait for the client; runs inside
 * the caller's transaction. */
export async function marketingBatchOpenStep(
  s: MarketingStoreOps, ports: Ports, a: { client: string; from: string;
    to: string; now: string },
): Promise<MarketingActAnswer<{ batch: MarketingBatch }>> {
  const l = await s.list(a.client, "action", (x) => x.payload.type
    === "post" && OPEN.includes(x.state) && dayOf(x.dueAt) >= a.from
    && dayOf(x.dueAt) <= a.to);
  const rels = await s.list(a.client, "release");
  if (!l.ok || !rels.ok) {
    return marketingActRefuse("store-failed", "cannot read");
  }
  const list = l.records.map((x) => x.record);
  const j = await marketingJudge(s, ports, a.client, list, []);
  if (!j.ok) return j;
  const waits = list.filter((_, i) => marketingAsked(j.judged[i]!.answer)
    ?.includes("client")).map((x) => x.id).sort();
  if (waits.length === 0) {
    return marketingActRefuse("not-found", "no post waits for release");
  }
  if (waits.length > MARKETING_BATCH_MAX) {
    return marketingActRefuse("batch-too-big",
      `a batch holds at most ${MARKETING_BATCH_MAX} actions`);
  }
  return keep(s, a, waits);
}

async function keep(s: MarketingStoreOps, a: { client: string;
  from: string; to: string; now: string }, items: string[]) {
  const batch = MarketingBatch.parse({ id: marketingKeyedId("batch",
    a.client, a.from, a.to, ...items), client: a.client, from: a.from,
  to: a.to, items, state: "open", createdAt: a.now });
  const w = await s.create(a.client, "batch", batch);
  if (!w.ok && w.code !== "exists") {
    return marketingActRefuse("store-failed", w.message);
  }
  return marketingOk({ batch });
}

/** Releases every action of a batch as it was shown, or none. */
export async function marketingBatchReleaseStep(
  s: MarketingStoreOps, ports: Ports, a: { client: string;
    signer: MarketingSigner; now: string; batch: string;
    shown: readonly { action: string; hash: string }[] },
): Promise<MarketingActAnswer<{ releases: string[]; fresh: string[] }>> {
  const b = await s.get(a.client, "batch", a.batch);
  if (!b.ok) return marketingActRefuse("not-found", "no such batch");
  if (b.record.state !== "open" && b.record.state !== "released") {
    return marketingActRefuse("batch-changed", "the batch is closed");
  }
  const same = a.shown.length === b.record.items.length
    && a.shown.every((x) => b.record.items.includes(x.action));
  if (!same || a.shown.length > MARKETING_BATCH_MAX) {
    return marketingActRefuse(same ? "batch-too-big" : "batch-changed",
      "the batch is not what was shown");
  }
  const r = await marketingReleaseStep(s, ports, { client: a.client,
    signer: a.signer, now: a.now, screen: "batch", pairs: a.shown });
  if (!r.ok) {
    return r.code === "hash-changed" || r.code === "action-closed"
      ? marketingActRefuse("batch-changed",
        "an action changed after the batch was shown") : r;
  }
  const w = await s.replace(a.client, "batch",
    { ...b.record, state: "released" }, b.version);
  return w.ok ? marketingOk({ releases: r.releases.map((x) => x.id),
    fresh: r.fresh }) : marketingActRefuse("store-failed", w.message);
}
