// A calendar and a paid plan start once for each running order of their
// service; an event's matter is the client's own.
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingServiceSteps }
  from "../../../src/marketing/services/orchestrator-service-steps";
import { marketingHaveOf, marketingReadView }
  from "../../../src/marketing/services/orchestrator-facts";
import { marketingClientWide }
  from "../../../src/marketing/services/job-of";
import { m2aRig, storeDoc, type M2aRig } from "./m2a-kit";
import { paidOrder, PERIOD } from "./paid-kit";

const J = (n: number) => `C-0001-J00${n}`;
const NOW = "2026-12-06T09:00:00Z";
const job = async (r: M2aRig, n: number, order: string) => {
  const w = await r.ports.store.create(r.client, "job", { client: r.client,
    number: J(n), n, kind: "website", title: "Order", order,
    openedBy: { kind: "system", id: "test" },
    openedAt: "2026-12-01T00:00:00Z" } as never);
  expect(w.ok).toBe(true);
};
const closed = async (r: M2aRig, n: number) => {
  const w = await r.ports.store.create(r.client, "job-history", { client:
    r.client, jobNumber: J(n), seq: 1, at: NOW, by: { kind: "system",
    id: "test" }, kind: "closed", what: "closed" } as never);
  expect(w.ok).toBe(true);
};
/** Orders of one service, each with its job unless said. */
async function rig(orders: number, service = "organic-social",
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
const stepsOf = async (r: M2aRig, artifact: string, steps: any[]) => {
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
const START = (artifact: string) => [{ kind: "start", artifact,
  version: 1, period: PERIOD, by: "social-media-manager" }];
const CAL = "content-calendar";
const opened = async (r: M2aRig, times: number) => {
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

describe("a calendar's start", () => {
  it("is one task for each running order, however often it ticks",
    async () => {
      const r = await rig(2);
      expect(await opened(r, 3)).toEqual([J(1), J(2)]);
    });

  it("waits with a row on a calendar that names neither", async () => {
    const r = await rig(2);
    await storeDoc(r, CAL, 1, "in-review");
    const got = await stepsOf(r, CAL, []);
    // neither takes it for its own: each starts one of its own
    expect(got.mine.map((s) => s.kind)).toEqual(["start", "start"]);
    const l = await r.ports.store.list(r.client, "alarm", (a) =>
      a.subject.startsWith("order unnamed "));
    expect(l.ok && l.records.length).toBe(1);
  });

  it("is not opened for a closed order", async () => {
    const r = await rig(2);
    await closed(r, 1);
    expect(await opened(r, 1)).toEqual([J(2)]);
  });

  it("is not opened where every order is closed", async () => {
    const r = await rig(1);
    await closed(r, 1);
    expect(await opened(r, 1)).toEqual([]);
  });

  it("carries the one order's job", async () => {
    const r = await rig(1);
    expect(await opened(r, 2)).toEqual([J(1)]);
  });

  it("waits with one row where no job names the order", async () => {
    const r = await rig(1, "organic-social", false);
    expect(await opened(r, 2)).toEqual([]);
    const l = await r.ports.store.list(r.client, "alarm", (a) =>
      a.subject.startsWith("order start "));
    expect(l.ok && l.records.length).toBe(1);
  });

  it("is not opened for an order of another service", async () => {
    const r = await rig(1, "website");
    expect(await opened(r, 1)).toEqual([]);
  });
});

describe("a paid plan's start", () => {
  it("is one for each running paid order, with its job", async () => {
    const r = await rig(2, "paid-social");
    const got = await stepsOf(r, "paid-media-plan",
      START("paid-media-plan"));
    expect(got.mine.filter((s) => s.kind === "start")
      .map((s) => s.order).sort()).toEqual([J(1), J(2)]);
  });
});

describe("an event's matter", () => {
  it("is the client's own, and no other kind is let through so", () => {
    const of = (artifact: string) => marketingClientWide(
      { artifact } as never);
    expect(of("escalation")).toEqual({ noOrder: true });
    expect(of("work-request")).toEqual({ noOrder: true });
    expect(of(CAL)).toEqual({});
    expect(of("paid-media-plan")).toEqual({});
  });
});
