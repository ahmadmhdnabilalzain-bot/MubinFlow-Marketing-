// Every reader takes the same document: the run's order's, its period's,
// then the highest version. A January task reading "latest" never gets
// December's higher version.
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
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  return { text: JSON.stringify(a.output),
    talks: l.ok ? l.records.map((x) => x.record) : [] };
}

const list = async (store: never) => (await (store as {
  list(): Promise<{ records: never[] }> }).list()).records;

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
  it("never guesses an order's document for a run with no order",
    async () => {
      const docs = rows([[NEXT, "C-0001-J001"]]);
      expect(marketingPickDoc(await list(docs), { artifact: DOC,
        period: NEXT })).toBeNull();
      expect(await find([[NEXT, "C-0001-J001"]], { period: NEXT }))
        .not.toBeNull();
      expect(await find([[NEXT, "C-0001-J001"], [NEXT, "C-0001-J002"]],
        { period: NEXT })).toBeNull();
    });
});
