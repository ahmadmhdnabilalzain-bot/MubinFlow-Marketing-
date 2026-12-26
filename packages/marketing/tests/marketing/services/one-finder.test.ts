// Every reader takes the same document: the run's order's, its period's,
// then the highest version. A January task reading "latest" never gets
// December's higher version.
import { marketingAnswerAlarm } from "../../../src/marketing";
import type { MarketingStoredDocument } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingPickDoc }
  from "../../../src/marketing/services/doc-pick";
import { marketingFindDoc }
  from "../../../src/marketing/services/toolhost-moves";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const DOC = "creative-direction";
const NEXT = "2027-01-01-31d";
const signed = { signOff: { by: "account-manager", date: "2026-12-06" } };

async function read(period: string, version?: number) {
  const r = await m2aRig();
  await storeDoc(r, DOC, 3, "signed-off", signed);
  await storeDoc(r, DOC, 1, "signed-off", signed, CLIENT, false,
    undefined, { period: NEXT });
  const task = { id: crypto.randomUUID(), client: CLIENT,
    agent: "copywriter" as never, artifact: "copy-deliverable" as never,
    step: "start", version: 1, todo: "Write it.", period,
    createdAt: "2026-12-06T09:00:00.000Z", state: "running" as const,
    builtFrom: [] };
  await r.ports.store.create(CLIENT, "task", task);
  const host = r.tools.forRun({ client: CLIENT, agent: task.agent, task,
    step: { kind: "start", artifact: task.artifact, version: 1, period,
      by: task.agent } as never });
  const a = await host.call("artifact_read" as never, { client: CLIENT,
    artifact: DOC, ...(version ? { version } : {}) } as never) as
    { ok: boolean; message: string; output?: any };
  expect(a.ok, a.message).toBe(true);
  expect(a.output.period).toBeDefined();
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  return { text: JSON.stringify(a.output),
    talks: l.ok ? l.records.map((x) => x.record) : [] };
}

type Rows = { record: MarketingStoredDocument }[];
const list = async (store: never) => (await (store as {
  list(): Promise<{ records: Rows }> }).list()).records;

describe("one finder for every reader", () => {
  it.each([[NEXT, 1], [PERIOD, 3]])(
    "a task of %s reading the latest gets version %i", async (p, v) => {
      const got = await read(p);
      expect(got.talks.map((t) => t.ref?.version)).toEqual([v]);
    });
});

describe("never a neighbour's month", () => {
  const rows = (docs: [string | undefined, string | undefined][]) => ({
    list: async () => ({ ok: true, records: docs.map(([period, job]) => ({
      record: { period, jobNumber: job, envelope: { artifact: DOC,
        version: 1 } } })) }) }) as never;
  const find = (docs: [string | undefined, string | undefined][],
    at: object) => marketingFindDoc(rows(docs), CLIENT,
    { artifact: DOC, version: 1 }, { artifact: "copy-deliverable",
      ...at });
  it("gives a January step no December plan", async () => {
    expect(await find([[PERIOD, undefined]], { period: NEXT })).toBeNull();
  });
  it("takes the only order's document for a run with no order, and none "
    + "where several orders have one", async () => {
      const pick = async (docs: [string, string][]) => marketingPickDoc(
        await list(rows(docs)), { artifact: DOC, period: NEXT });
      expect((await pick([[NEXT, "C-0001-J001"]]))?.record)
        .toMatchObject({ jobNumber: "C-0001-J001" });
      expect(await pick([[NEXT, "C-0001-J001"], [NEXT, "C-0001-J002"]]))
        .toBeNull();
    });
});

describe("a record is read up to the task's own period", () => {
  const log = (periods: string[]) => periods.map((period) => ({
    record: { period, envelope: { artifact: "learning-log",
      version: 1 } } })) as never;
  const pick = (periods: string[]) => (marketingPickDoc(log(periods),
    { artifact: "creative-brief", period: PERIOD }) as
    { record: { period: string } } | null)?.record.period;
  it("reads the latest before, never a later one", () => {
    expect(pick(["2026-10-01-31d", "2026-11-01-30d", NEXT]))
      .toBe("2026-11-01-30d");
    expect(pick([NEXT])).toBeUndefined();
  });
});

describe("several orders, no order on the run", () => {
  it("is one row that names them, and the read says so", async () => {
    const r = await m2aRig();
    for (const [v, job] of [[1, "C-0001-J001"], [2, "C-0001-J002"]] as const) {
      await r.ports.store.create(CLIENT, "job", { client: CLIENT,
        number: job, n: v, kind: "other", title: job,
        openedBy: { kind: "system", id: "test" },
        openedAt: "2026-12-06T09:00:00.000Z" } as never);
      await storeDoc(r, DOC, v, "signed-off", signed, CLIENT, false,
        undefined, { jobNumber: job });
    }
    const task = { id: crypto.randomUUID(), client: CLIENT,
      agent: "copywriter" as never, artifact: "copy-deliverable" as never,
      step: "start", version: 1, todo: "Write it.", period: PERIOD,
      createdAt: "2026-12-06T09:00:00.000Z", state: "running" as const,
      builtFrom: [] };
    await r.ports.store.create(CLIENT, "task", task);
    const host = r.tools.forRun({ client: CLIENT, agent: task.agent, task,
      step: { kind: "start", artifact: task.artifact, version: 1,
        period: PERIOD, by: task.agent } as never });
    for (let n = 0; n < 2; n++) {
      const a = await host.call("artifact_read" as never,
        { client: CLIENT, artifact: DOC } as never) as
        { ok: boolean; message: string };
      expect(a.ok).toBe(false);
      expect(a.message).toContain("C-0001-J001, C-0001-J002");
    }
    const l = await r.ports.store.list(CLIENT, "alarm");
    expect(l.ok && l.records.filter((x) =>
      x.record.subject.startsWith("which-order"))).toHaveLength(1);
    // answered, it rests a day; asked again after that, it comes back
    const row = async () => {
      const all = await r.ports.store.list(CLIENT, "alarm");
      return all.ok ? all.records.map((x) => x.record)
        .find((x) => x.subject.startsWith("which-order"))! : undefined!;
    };
    await marketingAnswerAlarm(r.ports.store, CLIENT, "talk-held",
      (await row()).subject, (await row()).raisedAt, "account-manager",
      { kind: "reason", words: "The second" });
    const later = new Date(Date.parse((await row()).raisedAt) + 90_000_000)
      .toISOString();
    r.ports.clock.now = async () => ({ ok: true, instant: later }) as never;
    await host.call("artifact_read" as never,
      { client: CLIENT, artifact: DOC } as never);
    expect((await row()).answer).toBeUndefined();
    expect((await row()).figures).toContain('answered: "The second"');
  });
});
