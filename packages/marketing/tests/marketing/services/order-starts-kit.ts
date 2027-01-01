// Orders of one service with their jobs, and the starts of a calendar.
import { expect } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingServiceSteps }
  from "../../../src/marketing/services/orchestrator-service-steps";
import { marketingHaveOf, marketingReadView }
  from "../../../src/marketing/services/orchestrator-facts";
import { m2aRig, storeDoc, type M2aRig } from "./m2a-kit";
import { paidOrder, PERIOD } from "./paid-kit";

export const J = (n: number) => `C-0001-J00${n}`;
export const NOW = "2026-12-06T09:00:00Z";
export const job = async (r: M2aRig, n: number, order: string) => {
  const w = await r.ports.store.create(r.client, "job", { client: r.client,
    number: J(n), n, kind: "website", title: "Order", order,
    openedBy: { kind: "system", id: "test" },
    openedAt: "2026-12-01T00:00:00Z" } as never);
  expect(w.ok).toBe(true);
};
export const closed = async (r: M2aRig, n: number) => {
  const w = await r.ports.store.create(r.client, "job-history", { client:
    r.client, jobNumber: J(n), seq: 1, at: NOW, by: { kind: "system",
    id: "test" }, kind: "closed", what: "closed" } as never);
  expect(w.ok).toBe(true);
};
/** Orders of one service, each with its job unless said. */
export async function rig(orders: number, service = "organic-social",
  named = true) {
  const r = await m2aRig({ paid: false });
  for (let n = 1; n <= orders; n += 1) {
    await paidOrder(r as never, { id: `order-${n}`, service,
      ...(service === "paid-social" ? { adAed: 1000 } : {}) });
    if (named) await job(r, n, `order-${n}`);
  }
  if (!named) await job(r, 1, "another");
  for (const a of ["research-dossier", "marketing-strategy",
    "content-pillars", "brand-guidelines", "arabic-brand-sheet",
    "budget-allocation", "creative-direction", "measurement-plan"]) {
    const row = MARKETING_ARTIFACTS.find((x) => x.id === a)!;
    await storeDoc(r, a, 1, row.signOff === null ? "released"
      : "signed-off", row.signOff === null ? {} : { signOff: { by:
      row.signOff, date: "2026-12-06" }, clientApproval: { name: "Faisal",
      role: "Owner", date: "2026-12-06", proof: "App" } });
  }
  return r;
}
export const stepsOf = async (r: M2aRig, artifact: string, steps: any[]) => {
  const v = await marketingReadView(r.ports, r.ports.store, r.client,
    PERIOD);
  if (!v.ok) throw new Error(v.message);
  // the rig's drafted stand-ins are no part of the case
  const docs = v.view.docs.filter((d) => d.envelope.status !== "draft"
    && d.envelope.artifact !== "social-report");
  const view = { ...v.view, docs, have: docs.map(marketingHaveOf) };
  const out = await marketingServiceSteps(r.ports.store, view, steps, NOW);
  return { v: view, mine: out.filter((s) => s.artifact === artifact) };
};
export const START = (artifact: string) => [{ kind: "start", artifact,
  version: 1, period: PERIOD, by: "social-media-manager" }];
export const CAL = "content-calendar";
export const opened = async (r: M2aRig, times: number) => {
  for (let i = 0; i < times; i += 1) {
    const got = await stepsOf(r, CAL, START(CAL));
    for (const s of got.mine) {
      const made = await marketingEnsureTask(r.ports.store, r.client, s,
        got.v, NOW);
      expect(made.ok).toBe(true);
    }
  }
  const l = await r.ports.store.list(r.client, "task",
    (t) => t.artifact === CAL);
  return l.ok ? l.records.map((x) => x.record.jobNumber).sort() : [];
};
