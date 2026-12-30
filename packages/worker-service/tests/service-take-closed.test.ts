// A take allowed after its month ended. The clock's walk never places a
// monthly step of an ended month again: nothing is queued, and the row
// closes saying nothing was bought. A step made once is still walked.
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { paidOrder } from
  "../../marketing/tests/marketing/services/paid-kit";
import { createService, memoryRecords, pilotHost } from "../src";
import { addClient, fakeJobs, movingClock, open, scripted } from "./kit";

const CLIENT = "demo-bakery";

/** A service whose first paid runs lose their results. */
async function lostRun(artifact: string) {
  const m = movingClock("2026-12-06T06:00:00.000Z");
  const p = await open({ session: scripted(), clock: m.clock });
  await addClient(p, CLIENT);
  // the month's steps are walked for a paid month (5dr)
  await paidOrder({ client: CLIENT, host: { ports: p.ports } } as never,
    { package: 1 });
  const ports = p.ports as any;
  const good = ports.store;
  const state = { cut: true, runs: [] as string[] };
  const lost = { task: "" };
  const no = Promise.resolve({ ok: false, code: "transaction-failed",
    message: "down" });
  const wrap = (s: any): any => ({ ...s,
    create: (c: string, k: string, v: unknown) =>
      k === "agent-run" && state.cut && (v as any).task === lost.task
        ? no : s.create(c, k, v),
    replace: (c: string, k: string, v: any, n: number) =>
      k === "run-start" && state.cut && v.id === lost.task
        ? no : s.replace(c, k, v, n),
    transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) });
  ports.store = wrap(good);
  const run = ports.runner.run.bind(ports.runner);
  ports.runner.run = async (c: string, i: any) => {
    state.runs.push(i.task.id);
    const cut = state.cut && !lost.task && i.task.artifact === artifact;
    if (cut) lost.task = i.task.id;
    return run(c, cut
      ? { ...i, tools: { call: async () => ({ ok: true }) } } : i);
  };
  const svc = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
    records: memoryRecords() } as never);
  for (let n = 0; n < 6 && !lost.task; n += 1) await svc.tick();
  state.cut = false;
  for (let n = 0; n < 3; n += 1) await svc.tick();
  const rows = async () => (await good.list(CLIENT, "alarm")).records
    .map((x: any) => x.record)
    .filter((a: any) => a.subject.startsWith("run "));
  const task = async (id: string) =>
    (await good.get(CLIENT, "task", id)).record;
  return { p, m, good, state, svc, rows, task };
}

async function allowedLater(artifact: string) {
  const x = await lostRun(artifact);
  const [row] = await x.rows();
  const id = row.subject.slice(4);
  const bought = () => x.state.runs.filter((t) => t === id).length;
  expect(bought()).toBe(1);
  x.m.to("2027-03-10T06:00:00.000Z");
  await marketingAnswerAlarm(x.good, CLIENT, "talk-held", row.subject,
    x.m.at(), "account-manager",
    { kind: "action", words: "Run it again.", goOn: true });
  for (let n = 0; n < 3; n += 1) await x.svc.tick();
  const after = (await x.rows()).find((a: any) =>
    a.subject === row.subject);
  const got = { bought: bought(), state: (await x.task(id)).state,
    closed: after.closedAt !== undefined, why: after.closedWhy };
  await x.p.close();
  return got;
}

describe("a take allowed after its month ended", () => {
  it("of a monthly step buys nothing and says so", async () => {
    const got = await allowedLater("content-calendar");
    expect(got.bought).toBe(1);
    expect(got.state).not.toBe("queued");
    expect(got.closed).toBe(true);
    expect(got.why).toBe("This month's work is closed; nothing was bought.");
  }, 280_000);
  it("of a step made once is taken", async () => {
    const got = await allowedLater("client-brief");
    expect(got.bought).toBe(2);
    expect(got.closed).toBe(true);
  }, 280_000);
});
