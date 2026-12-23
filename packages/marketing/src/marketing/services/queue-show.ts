// A document whose "shown to client" action a person released is shown
// to the client then, with no agent asking again.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingCatalogueEntry, marketingLifecycleRow,
  marketingShowerOf,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingReadView } from "./orchestrator-facts";
import { marketingPeriodAt } from "./period-at";
import { marketingAuditMove, marketingMoveFacts } from "./toolhost-moves";
import type { MarketingActPorts } from "./queue-types";

/** The released actions of these releases that show a document. */
export async function marketingShowReleased(p: MarketingActPorts,
  client: string, releases: readonly string[]): Promise<void> {
  const l = await p.store.list(client, "release",
    (r) => releases.includes(r.id));
  if (!l.ok) return;
  for (const { record } of l.records) {
    for (const x of record.actions) {
      const a = await p.store.get(client, "action", x.action);
      if (a.ok && a.record.state === "stored") {
        await show(p, client, a.record);
      }
    }
  }
}

/** The stored document a report action was made for. */
async function docOf(s: MarketingStoreOps, client: string,
  a: MarketingAction) {
  const l = await s.list(client, "document");
  return l.ok ? l.records.find(({ record: d }) => marketingKeyedId(
    "report", client, d.envelope.artifact, String(d.envelope.version),
    d.key ?? "-") === a.payload.ref) : undefined;
}

async function show(p: MarketingActPorts, client: string,
  a: MarketingAction) {
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)?.kind;
  if (kind !== "shown-to-client" || a.payload.type !== "report") return;
  const day = await p.clock.localDate();
  if (!day.ok) return;
  const shown = await p.store.transaction(client, async (tx) => {
    const got = await docOf(tx, client, a);
    if (!got) return marketingOk({ moved: false });
    const d = got.record;
    const e = marketingCatalogueEntry(d.envelope.artifact);
    if (marketingLifecycleRow(d.envelope.artifact)?.releasedBy !== "show"
      || !e || marketingShowerOf(e) !== a.agent) {
      return marketingOk({ moved: false });
    }
    const period = d.period ?? await marketingPeriodAt(tx, client, day.date);
    const v = await marketingReadView(p, tx, client, period ?? "");
    if (!v.ok) return v;
    const env = { ports: p, run: { client, agent: a.agent } } as never;
    const moved = marketingApplyMove(d.envelope, { kind: "show",
      by: a.agent, date: day.date, level: v.view.level },
    marketingMoveFacts(env, v.view, d, d.major ?? v.view.major));
    if (!moved.ok) return marketingOk({ moved: false });
    const w = await tx.replace(client, "document",
      { ...d, envelope: moved.envelope }, got.version);
    if (!w.ok) return w;
    await marketingAuditMove(p as never, client, a.agent,
      [d.envelope.artifact, String(d.envelope.version), "show"]);
    return marketingOk({ moved: true });
  });
  if (shown.ok && "moved" in shown && shown.moved) await tell(p, client, a);
}

async function tell(p: MarketingActPorts, client: string,
  a: MarketingAction) {
  const sw = await p.store.get(client, "switch", client);
  if (!sw.ok) return;
  await p.notify.put(client, { to: { kind: "user",
    userId: sw.record.changedBy.userId, role: "client-owner" },
  kind: "to-read", refersTo: [a.id], idempotencyKey: `show-${a.id}` });
}
