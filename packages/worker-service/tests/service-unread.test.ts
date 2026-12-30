// One client's records that cannot be read hold that client only: its row
// reaches the account manager after three ticks and the others go on.
import { describe, expect, it } from "vitest";
import { createService, memoryRecords, pilotHost } from "../src";
import { addClient, fakeJobs, open, scripted } from "./kit";

const BAD = "demo-bakery", OK = "demo-florist";

async function ticks(kind: string, n: number) {
  const p = await open({ session: scripted() });
  for (const c of [BAD, OK]) await addClient(p, c);
  const s: any = p.ports.store;
  const get = s.get.bind(s), list = s.list.bind(s);
  const no = { ok: false, code: "transaction-failed", message: "down" };
  s.get = (c: string, k: string, key: string) =>
    c === BAD && k === kind ? Promise.resolve(no) : get(c, k, key);
  s.list = (c: string, k: string, f?: unknown) =>
    c === BAD && k === kind ? Promise.resolve(no) : list(c, k, f);
  const svc = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
    records: memoryRecords() } as never);
  for (let i = 0; i < n; i += 1) await svc.tick();
  const rows: any = await list(BAD, "alarm");
  const bad: any = await list(BAD, "agent-run");
  const good: any = await list(OK, "agent-run");
  await p.close();
  return { rows: rows.records.map((r: any) => r.record)
    .filter((r: any) => r.kind === "talk-held"), bad: bad.records.length,
  good: good.records.length };
}

describe.each(["callback-event", "client-request", "task", "consult",
  "agent-run"])(
  "%s unreadable for one client", (kind) => {
    it("holds it, tells after three and lets the other go on",
      async () => {
        const r = await ticks(kind, 8);
        expect(r.rows).toHaveLength(1);
        expect(r.bad).toBe(0);
        expect(r.good).toBeGreaterThan(0);
      }, 280_000);
  });

describe("the tasks can be read again", () => {
  it("closes the row, and the run goes", async () => {
    const p = await open({ session: scripted() });
    await addClient(p, BAD);
    const s: any = p.ports.store;
    const list = s.list.bind(s);
    let down = true;
    s.list = (c: string, k: string, f?: unknown) => down && k === "task"
      ? Promise.resolve({ ok: false, code: "transaction-failed",
        message: "down" }) : list(c, k, f);
    const svc = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
      records: memoryRecords() } as never);
    for (let i = 0; i < 5; i += 1) await svc.tick();
    const rows = async () => {
      const l: any = await list(BAD, "alarm");
      return l.records.map((r: any) => r.record)
        .filter((r: any) => r.kind === "talk-held");
    };
    expect((await rows()).map((r: any) => r.subject)
      .filter((x: string) => x.startsWith("ceiling "))).toEqual([]);
    down = false;
    for (let i = 0; i < 5; i += 1) await svc.tick();
    expect((await rows()).filter((r: any) => !r.closedAt)).toEqual([]);
    expect(((await list(BAD, "agent-run")) as any).records.length)
      .toBeGreaterThan(0);
    await p.close();
  }, 280_000);
});
