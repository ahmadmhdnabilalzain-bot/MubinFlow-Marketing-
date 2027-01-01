// A client whose folder is strict, with two orders: none of the steps
// that are built from no document is refused for want of a job.
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS, marketingPeriodFrom } from "@payroll/contract";
import { marketingReadView }
  from "../../../src/marketing/services/orchestrator-facts";
import { marketingPrepareStep }
  from "../../../src/marketing/services/orchestrator-run";
import { marketingServiceSteps }
  from "../../../src/marketing/services/orchestrator-service-steps";
import { CLIENT, m2aRig } from "./m2a-kit";
import { paidOrder } from "./paid-kit";

const START = "2026-12-01", KEY = `${START}-31d`;
const J1 = "C-0001-J001", J2 = "C-0001-J002";
const AT = "2026-12-06T09:00:00.000Z";
const CLIENTS = ["trend-watch", "competitor-watch", "task-log",
  "access-checklist", "community-rules"];
const FIRST = ["creative-direction", "client-brief", "research-dossier",
  "marketing-strategy", "content-pillars", "brand-guidelines",
  "arabic-brand-sheet", "measurement-plan"];

async function strict() {
  const r = await m2aRig({ paid: false });
  expect(marketingPeriodFrom(START, 31)).toBeTruthy();
  await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0001", strict: true, createdAt: AT } as never);
  for (const [n, job, service] of [[1, J1, "organic-social"],
    [2, J2, "paid-social"]] as const) {
    await paidOrder(r as never, { id: `order-${n}`, service, start: START,
      days: 31, ...(service === "paid-social" ? { adAed: 1000 } : {}) });
    const made = await r.ports.store.create(CLIENT, "job", { client: CLIENT,
      number: job, n, kind: "website", title: service, order: `order-${n}`,
      openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
    expect(made.ok ? "" : made.message).toBe("");
  }
  return r;
}

const producer = (id: string) =>
  MARKETING_ARTIFACTS.find((a) => a.id === id)!.producer;

describe("a strict folder with two orders", () => {
  it.each([...CLIENTS.map((a) => [a, "the client"]),
    ...FIRST.map((a) => [a, J1]), ["budget-allocation", J2]])(
    "opens %s for %s", async (artifact, whose) => {
      const r = await strict();
      const v: any = await marketingReadView(r.ports as never,
        r.ports.store, CLIENT, KEY);
      expect(v.ok ? "" : v.message).toBe("");
      const row = { kind: "start", artifact, version: 1, period: KEY,
        by: producer(artifact!) };
      const steps = await marketingServiceSteps(r.ports.store, v.view,
        [row as never], AT);
      const stopped: { why: string }[] = [];
      await marketingPrepareStep(r.ports as never, {} as never, v.view,
        steps[0]!, { stopped } as never, 9);
      expect(stopped.map((s) => s.why)).toEqual([]);
      const tasks: any = await r.ports.store.list(CLIENT, "task");
      expect(tasks.records.map((x: any) => x.record.noOrder
        ? "the client" : x.record.jobNumber)).toEqual([whose]);
      // what such a run costs is kept too
      const cost = await r.ports.store.create(CLIENT, "cost-entry", {
        id: "c1", client: CLIENT, period: KEY, artifact,
        ...(whose === "the client" ? {} : { jobNumber: whose }),
        provider: "claude", cost: 1, currency: "AED",
        source: { type: "run", id: "r1" }, at: AT } as never);
      expect(cost.ok ? "" : cost.message).not.toContain("names its job");
    });
});
