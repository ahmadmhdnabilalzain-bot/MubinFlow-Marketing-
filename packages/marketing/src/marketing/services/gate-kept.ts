// A client's yes our own gate check could not finish: they did their
// part, so it is kept and the clock asks the gate again, on the same
// slots as every silent seat. It goes through for exactly what was
// shown; a piece that changed, or that a check then refuses, drops it
// and the client is asked again.
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId, marketingNow } from "./common";
import { marketingGateActions, type MarketingGateConfig }
  from "./gate-queue";
import type { MarketingGateRecord, MarketingKept } from "./gate-record";
import { marketingApart } from "./record-apart";
import { marketingBatchReleaseStep } from "./queue-batch";
import { marketingReleaseStep } from "./queue-release";
import { marketingAuditSigner, marketingTx } from "./queue-seat";
import { marketingShowReleased } from "./queue-show";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Ports = MarketingActPorts;
export type MarketingPress = Omit<MarketingKept, "at" | "tried">;
type Gated = { ok: true } | { ok: false; message: string };

/** The release of one press, in the caller's transaction. */
export function marketingPressStep(s: MarketingStoreOps, p: Ports,
  client: string, x: MarketingPress, now: string, gated: Gated) {
  const a = { client, signer: x.signer, now, pairs: x.pairs,
    gate: async () => gated };
  return x.screen === "batch"
    ? marketingBatchReleaseStep(s, p, { ...a, batch: x.batch!,
      max: x.max!, shown: x.pairs })
    : marketingReleaseStep(s, p, { ...a, screen: "queue" });
}

async function record(p: Ports, client: string, id: string,
  change: (r: MarketingGateRecord) => MarketingGateRecord) {
  const got = await p.store.get(client, "gate-result", id);
  if (!got.ok) throw new Error(got.message);
  const w = await p.store.replace(client, "gate-result",
    change(got.record), got.version);
  if (!w.ok) throw new Error(w.message);
}

const DRY = "the yes would be taken";

/** Keeps the press on the pieces `unrun`, if nothing but the checks
 * stands against it; else the refusal the release would give. */
export async function marketingKeepYes(p: Ports, client: string,
  x: MarketingPress, now: string, unrun: string[]):
  Promise<MarketingActAnswer<{ releases: string[]; already: boolean;
    received: boolean }>> {
  // tried with the checks passed and rolled back: nothing is written
  const dry = await marketingTx(p.store, client, async (s) => {
    const r = await marketingPressStep(s, p, client, x, now, { ok: true });
    return r.ok ? marketingActRefuse("rule-refused", DRY) : r;
  });
  if (dry.ok || dry.message !== DRY) return dry as never;
  for (const id of unrun) {
    await record(p, client, id, (r) => ({ ...r, kept: { ...x, at: now } }));
  }
  return marketingOk({ releases: [], already: false, received: true });
}

async function dropped(p: Ports, client: string, ids: string[]) {
  for (const id of ids) {
    await record(p, client, id, ({ kept: _k, ...r }) => r);
  }
}

/** One kept press, taken one step. */
async function again(p: Ports, g: MarketingGateConfig, client: string,
  k: MarketingKept, ids: string[], now: string) {
  const gated = await marketingGateActions(p.store, client,
    k.pairs.map((x) => x.action), g, now);
  if (!gated.ok && gated.unrun) {
    for (const id of ids) {
      await record(p, client, id, (r) => ({ ...r,
        kept: { ...k, tried: now } }));
    }
    return;
  }
  const tx = gated.ok ? await marketingTx(p.store, client, (s) =>
    marketingPressStep(s, p, client, k, now, gated)) : null;
  if (tx?.ok) {
    const made = (tx as unknown as { releases: (string | { id: string })[] })
      .releases.map((r) => typeof r === "string" ? r : r.id);
    await marketingShowReleased(p, client, made);
    const a = await marketingAuditSigner(p, client, k.signer, now,
      "release", made, marketingKeyedId("audit-kept", client, ...made));
    if (!a.ok) throw new Error(a.message);
  } else if (tx && tx.code === "store-failed") {
    return; // our own fault: the yes stays and is taken at the next pass
  }
  await dropped(p, client, ids);
}

async function ofClient(p: Ports, g: MarketingGateConfig, client: string,
  now: string): Promise<void> {
  const l = await p.store.list(client, "gate-result",
    (r) => r.kept !== undefined);
  if (!l.ok) throw new Error(l.message);
  const presses = new Map<string, { k: MarketingKept; ids: string[] }>();
  for (const { record: r } of l.records) {
    const k = r.kept!, key = JSON.stringify([k.at, k.pairs]);
    const had = presses.get(key) ?? { k, ids: [] };
    had.ids.push(r.id);
    presses.set(key, had);
  }
  for (const { k, ids } of presses.values()) {
    if (now < marketingTalkWakeSlot(k.at, k.tried)) continue;
    await again(p, g, client, k, ids, now);
  }
}

/** Every kept yes of every client that is due; one client's bad record
 * never holds another's yes. */
export async function marketingKeptApprovals(p: Ports,
  g: MarketingGateConfig): Promise<void> {
  const now = await marketingNow(p);
  if (!now.ok) throw new Error(now.message);
  const all = await p.store.operatorViewClientIds();
  if (!all.ok) throw new Error(all.message);
  for (const client of all.clients) {
    await marketingApart({ store: p.store, holder: client,
      now: () => now.instant }, client, { kind: "gate-result", id: client },
    () => ofClient(p, g, client, now.instant));
  }
}
