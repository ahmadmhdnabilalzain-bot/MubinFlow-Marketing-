// A talk whose run or start cannot be kept has one row from the first
// failed keep on; the store back, the talk goes on and the row closes.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingTalkHeldAlarm } from "../../../src/marketing";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";
import { laterBy } from "./talk-hour-kit";

const K = "00000000-0000-4000-8000-00000000000a";
const ASKER = "00000000-0000-4000-8000-00000000000b";
const AT = "2026-12-06T09:00:00.000Z";
const TALKS = [
  ["consult", "copywriter", "creative-director", "consult"],
  ["escalation", "account-manager", "operations-manager", "escalation"],
  ["review-point", "copywriter", "creative-director", "consult"],
  ["override", "account-manager", "operations-manager", "consult"],
  ["return", "creative-director", "copywriter", "consult"],
  ["support", "account-manager", "operations-manager", "consult"],
] as const;

async function world(channel: string, opener: string, to: string,
  artifact: string, broken: string) {
  let down = true;
  let mute = false;
  const no = { ok: false as const, code: "transaction-failed" as const,
    message: "down" };
  // a run that does its work and says nothing
  let runs = 0;
  const r = await m2aRig({ script: () => {
    runs += 1;
    return { calls: [], actualCost: 1000,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } });
  const store = r.ports.store as any;
  const fail = (f: any) => (c: string, k: string, rec: unknown) =>
    down && (k === broken || k === "alarm" && mute)
      ? Promise.resolve(no) : f(c, k, rec);
  const create = store.create.bind(store);
  const tx = store.transaction.bind(store);
  store.create = fail(create);
  store.transaction = (c: string, fn: (t: any) => unknown) => tx(c,
    (t: any) => fn({ ...t, create: fail(t.create.bind(t)) }));
  const talk = marketingTalkOpen({ id: K, client: CLIENT, n: 1,
    channel: channel as never, opener: opener as never, to: to as never,
    question: "Escalated: deadline.", askerTask: ASKER, consultTask: K,
    ...(channel === "escalation" ? { event: "answerer" } : {}) } as never,
  AT);
  const task = { client: CLIENT, todo: "Answer.", step: "start",
    version: 1, key: K, builtFrom: [], period: PERIOD, state: "queued",
    createdAt: AT };
  for (const [c, rec] of [["consult", talk], ["task", { ...task, id: K,
    agent: to, artifact }], ["task", { ...task, id: ASKER,
    agent: opener, artifact, state: "blocked",
    blockedReason: "consult", blockedAt: AT }]] as const) {
    const w = await create(CLIENT, c, rec);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  }
  const orch = r.make({ talksOnly: true });
  const walk = async (n: number) => {
    for (let i = 0; i < n; i += 1) {
      await orch.runClient({ client: CLIENT, period: PERIOD });
    }
  };
  // the rows that say a run or its start was not kept
  const rows = async () => {
    const l = await store.list(CLIENT, "alarm", (x: any) =>
      x.closedAt === undefined && x.figures.startsWith("Not kept"));
    return l.records.map((x: any) => x.record.subject);
  };
  const kept = async () => (await store.list(CLIENT, "agent-run",
    () => true)).records.length;
  const hold = (words: string) => marketingTalkHeldAlarm(store, CLIENT,
    talk, words, AT, undefined, "talk-open");
  const figures = async () => (await store.list(CLIENT, "alarm",
    (x: any) => x.closedAt === undefined
      && x.subject === `talk ${K}`)).records.map((x: any) =>
    x.record.figures);
  return { kept, walk, rows, later: () => laterBy(r), hold, figures,
    runs: () => runs,
    mute: (x: boolean) => { mute = x; }, up: () => { down = false; } };
}

describe.each(TALKS)("a %s talk", (channel, opener, to, artifact) => {
  it.each(["agent-run", "run-start"])("has one row when its %s is not kept",
    async (broken) => {
      const w = await world(channel, opener, to, artifact, broken);
      await w.walk(1);
      expect(await w.rows()).toEqual([`talk ${K}`]);
      await w.walk(3);
      expect(await w.rows()).toEqual([`talk ${K}`]);
      // nothing is bought again while the run cannot be written
      expect(w.runs()).toBe(broken === "agent-run" ? 1 : 0);
      w.up();
      // the seat's next turn is due by the next hour
      await w.later();
      await w.walk(1);
      expect(await w.rows()).toEqual([]);
      // every run bought is on the books: the held one is not bought anew
      expect(await w.kept()).toBe(w.runs());
    });
});

describe("a row the store would not take either", () => {
  it.each(["agent-run", "run-start"])("is filed at the next walk (%s)",
    async (broken) => {
      const w = await world("consult", "copywriter", "creative-director",
        "consult", broken);
      w.mute(true);
      await w.walk(2);
      expect(await w.rows()).toEqual([]);
      w.mute(false);
      await w.walk(1);
      expect(await w.rows()).toEqual([`talk ${K}`]);
    });
});

describe("a talk another rule already holds", () => {
  it.each(["agent-run", "run-start"])("keeps that rule's row when its %s "
    + "is not kept and then is", async (broken) => {
    const w = await world("consult", "copywriter", "creative-director",
      "consult", broken);
    const held = "creative-director did not confirm; the order is held";
    await w.hold(held);
    await w.walk(2);
    expect(await w.figures()).toEqual([held]);
    w.up();
    await w.walk(1);
    expect(await w.figures()).toEqual([held]);
  });
});
