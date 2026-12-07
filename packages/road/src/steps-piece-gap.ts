// Where the piece chain stops: the walk's own account of why.
import { marketingPlanSlots } from "@payroll/engine/marketing";
import { marketingReadView } from "@payroll/marketing/marketing";
import { marketingStepsOf }
  from "../../marketing/src/marketing/services/orchestrator-steps";
import { expect } from "vitest";
import { PERIOD, type Road } from "./road";

export async function pieceChainStops(r: Road) {
  const all: any = await r.w.ports.store.list(r.client, "document");
  const rel = all.records.map((x: any) => ({ artifact:
    x.record.envelope.artifact, version: x.record.envelope.version,
  status: x.record.envelope.status, period: x.record.envelope.period
      ?? PERIOD, body: x.record.body }));
  const slots = marketingPlanSlots(rel as never);
  const v: any = await marketingReadView(r.w.ports as never,
    r.w.ports.store as never, r.client, PERIOD);
  const st: any = marketingStepsOf(v.view, slots.triggers);
  const count: Record<string, number> = {};
  for (const x of all.records) {
    const k = `${x.record.envelope.artifact}:${x.record.envelope.status}`;
    count[k] = (count[k] ?? 0) + 1;
  }
  // seven slots call the piece documents; seven creative briefs exist
  expect(slots.triggers.length).toBeGreaterThan(30);
  expect(count["creative-brief:draft"]).toBe(7);
  // and nothing else can start: copy and design wait for a document
  // that no trigger starts
  expect(st.steps).toHaveLength(0);
  const why = new Set<string>(st.blocked.map((b: any) =>
    `${b.artifact}: ${b.why}`));
  expect([...why].some((x) => /copy-deliverable: Not ready: creative-direction/
    .test(x))).toBe(true);
  expect(count["creative-direction:draft"]
    ?? count["creative-direction:signed-off"]).toBeUndefined();
  r.acct.add("The piece documents", "The released calendar's seven slots "
    + "called 50 piece documents; the seven creative briefs were made as "
    + "drafts and then the walk had no step to take.",
  { blocked: [...why].slice(0, 5) },
  "contract (copy-deliverable and design-deliverable need "
    + "creative-direction signed off) and engine plan-triggers (a slot "
    + "starts creative-brief, copy-deliverable, production-plan, "
    + "generation-plan and design-deliverable; nothing starts "
    + "creative-direction, which is per-campaign)");
}
