// One talk, one matter: no two pieces, versions, periods, keys or
// orders ever share a talk, so one's yes never closes another's fault.
import { describe, expect, it } from "vitest";
import {
  marketingTalkHold,
} from "../../../src/marketing";
import {
  marketingHandOverLeft, marketingHandOverOpen,
} from "../../../src/marketing/services/talks-a";
import {
  marketingFindDoc,
} from "../../../src/marketing/services/toolhost-moves";
import {
  CLIENT, PERIOD, m2aRig, storeDoc, type M2aRig,
} from "./m2a-kit";

const DOC = "creative-direction";
const NEXT = "2027-01-01-31d";
const AT = "2026-12-06T09:00:00.000Z";
const signed = { signOff: { by: "account-manager", date: "2026-12-06" } };
type Ans = { ok: boolean; message: string; output?: unknown };

async function order(r: M2aRig, number: string) {
  const w = await r.ports.store.create(CLIENT, "job", { client: CLIENT,
    number, n: Number(number.slice(-3)), kind: "website", title: "Order",
    openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
  if (!w.ok) throw new Error(w.message);
}

async function direction(r: M2aRig, period: string, jobNumber?: string) {
  await storeDoc(r, DOC, 1, "signed-off", signed, CLIENT, false,
    undefined, { period, ...(jobNumber ? { jobNumber } : {}) });
}

async function writer(r: M2aRig, period: string, jobNumber?: string) {
  const task = { id: crypto.randomUUID(), client: CLIENT,
    agent: "copywriter" as never,
    artifact: "copy-deliverable" as never, step: "start", version: 1,
    todo: "Write it.", period, createdAt: AT, state: "running" as const,
    builtFrom: [{ artifact: DOC as never, version: 1 }],
    ...(jobNumber ? { jobNumber } : {}) };
  await r.ports.store.create(CLIENT, "task", task);
  const host = r.tools.forRun({ client: CLIENT, agent: task.agent, task,
    step: { kind: "start", artifact: task.artifact, version: 1,
      period, by: task.agent } as never });
  return { task, host };
}

const finish = async (w: Awaited<ReturnType<typeof writer>>,
  words: string) => (await w.host.call("task_update" as never, {
  client: CLIENT, task: w.task.id, status: "done", used: [
    { ref: { artifact: DOC, version: 1 }, words }] } as never)) as Ans;

const handovers = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};

/** Two documents of the same version, each read and built from. */
async function pair(a: [string, string?], b: [string, string?]) {
  const r = await m2aRig();
  for (const n of [a[1], b[1]]) if (n) await order(r, n);
  await direction(r, a[0], a[1]);
  const first = await writer(r, a[0], a[1]);
  const done = await finish(first, "I take the first tone.");
  expect(done.ok, done.message).toBe(true);
  await direction(r, b[0], b[1]);
  const second = await writer(r, b[0], b[1]);
  return { r, first, second };
}

describe("a hand-over talk is one document's", () => {
  it("month 2's version 1 is not confirmed by month 1's", async () => {
    const { r, second } = await pair([PERIOD], [NEXT]);
    expect(await marketingHandOverOpen(r.ports.store, second.task as never,
      AT)).toBe(true);
    const left = await marketingHandOverLeft(r.ports.store,
      second.task as never);
    expect(left).toHaveLength(1);
    expect(await handovers(r)).toHaveLength(2);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).not.toBeNull();
    expect((await finish(second, "I take the second tone.")).ok).toBe(true);
    expect((await handovers(r)).map((t) => t.state))
      .toEqual(["confirmed", "confirmed"]);
  });
  it("is one a second order does not share", async () => {
    const { r, second } = await pair([PERIOD, "C-0001-J001"],
      [PERIOD, "C-0001-J002"]);
    await marketingHandOverOpen(r.ports.store, second.task as never, AT);
    expect(await marketingHandOverLeft(r.ports.store, second.task as never))
      .toHaveLength(1);
  });
  it("is opened by the next run where one died after the document",
    async () => {
      const r = await m2aRig();
      await direction(r, PERIOD);
      const w = await writer(r, PERIOD);
      expect(await marketingHandOverLeft(r.ports.store, w.task as never))
        .toEqual([]);
      expect((await finish(w, "I take the tone.")).ok).toBe(true);
      expect((await handovers(r))[0]!.state).toBe("confirmed");
    });
});


describe("the document a run means", () => {
  const BRIEF = "creative-brief";
  const at = (more: object) => ({ artifact: "copy-deliverable",
    period: PERIOD, ...more });
  const found = async (r: M2aRig, step: ReturnType<typeof at>) =>
    (await marketingFindDoc(r.ports.store, CLIENT,
      { artifact: BRIEF, version: 1 }, step))?.record;

  it("is its own order's, never another order's", async () => {
    const r = await m2aRig();
    for (const n of ["C-0001-J001", "C-0001-J002"]) {
      await order(r, n);
      await storeDoc(r, BRIEF, 1, "draft", {}, CLIENT, false,
        undefined, { jobNumber: n });
    }
    for (const n of ["C-0001-J001", "C-0001-J002"]) {
      expect((await found(r, at({ jobNumber: n })))?.jobNumber).toBe(n);
    }
  });
  it("is its own campaign's, never another's", async () => {
    const r = await m2aRig();
    for (const key of ["k1", "k2"]) {
      await storeDoc(r, BRIEF, 1, "draft", {}, CLIENT, false,
        undefined, { key });
    }
    for (const key of ["k1", "k2"]) {
      expect((await found(r, at({ key })))?.key).toBe(key);
    }
  });
});
