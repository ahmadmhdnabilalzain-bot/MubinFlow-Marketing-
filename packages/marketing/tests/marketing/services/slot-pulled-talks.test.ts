// An open talk about one slot that is gone waits with its post: not
// asked, holding nothing of the order, never a yes; due again once back.
import { describe, expect, it } from "vitest";
import {
  marketingTalkNeedsPerson, marketingTalkOpen, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import {
  marketingConsultSteps, marketingTalkHold,
} from "../../../src/marketing";
import { marketingGoneTalks } from
  "../../../src/marketing/services/slot-live";
import { marketingAboutDelivery, marketingTalkShut } from
  "../../../src/marketing/services/talk-door";
import {
  marketingTalkHeldAlarm, marketingTalkRowsOver,
} from "../../../src/marketing/services/talks-held";
import { marketingTalksWake } from
  "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";
import { put } from "./w1-kit";

const AT = "2026-12-06T09:00:00.000Z";
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

async function rig(key = "rim-202702-001", piece?: string) {
  const r: any = await m2aRig();
  await put(r, "content-calendar", "signed-off");
  const store = r.ports.store;
  const task = async (n: number, more: object) =>
    expect(await store.create(CLIENT, "task", { id: id(n), client: CLIENT,
      step: "start", version: 1, todo: "Write.", builtFrom: [],
      period: "2026-12-01-31d", state: "running", createdAt: AT, ...more }))
      .toMatchObject({ ok: true });
  await task(1, { agent: "copywriter", artifact: "copy-deliverable", key });
  const talk = { ...marketingTalkOpen({ id: "t1", client: CLIENT,
    channel: "consult", opener: "copywriter", to: "graphic-designer",
    question: "Which tone?" }, AT), askerTask: id(1), consultTask: id(2),
    ...(piece ? { piece } : {}) };
  expect(await store.create(CLIENT, "consult", talk))
    .toMatchObject({ ok: true });
  // a talk's own task is keyed by the talk
  await task(2, { agent: "graphic-designer", artifact: "consult",
    key: "t1" });
  const say = async (publishStatus: string) => {
    const l = await store.list(CLIENT, "document");
    const got = l.records.find((x: any) =>
      x.record.envelope.artifact === "content-calendar");
    const body = structuredClone(got.record.body);
    body.postAssetsAndApprovals[0].publishStatus = publishStatus;
    expect(await store.replace(CLIENT, "document",
      { ...got.record, body }, got.version)).toMatchObject({ ok: true });
  };
  const now = async () =>
    (await store.get(CLIENT, "consult", "t1")).record;
  const wake = async () => {
    const asked: string[] = [];
    await marketingTalksWake(store, CLIENT,
      marketingTalkWakeAt(await now())!, { consult: async (_c, _t, who) => {
        asked.push(who);
      } });
    return asked;
  };
  const rows = async () => (await store.list(CLIENT, "alarm",
    (a: any) => a.kind === "talk-held" && !a.closedAt)).records;
  return { store, talk, say, now, wake, rows };
}

describe("an open talk about a pulled slot", () => {
  it("is not asked and counts nothing, then is due where it stood",
    async () => {
      const r = await rig();
      await r.say("pulled");
      const before = await r.now();
      expect(await r.wake()).toEqual([]);
      expect(await r.now()).toEqual(before);
      await r.say("planned");
      expect(await r.wake()).not.toEqual([]);
    });
  it("holds nothing of the order, and is still never a yes", async () => {
    const r = await rig(undefined, "rim-202702-001");
    const delivery = () => marketingTalkShut(r.store, CLIENT,
      marketingAboutDelivery({ orders: ["o1"] }));
    expect(await marketingTalkHold(r.store, CLIENT)).toContain("t1");
    expect(await delivery()).toContain("t1");
    await r.say("pulled");
    expect(await marketingTalkHold(r.store, CLIENT)).toBeNull();
    expect(await delivery()).toBeNull();
    expect((await r.now()).state).toBe("open");
    // its own work still cannot go out
    expect(await marketingTalkShut(r.store, CLIENT, { only: true,
      piece: ["rim-202702-001"], order: { orders: ["o1"] } }))
      .toContain("t1");
  });
  it("opens no step for either side", async () => {
    const r = await rig();
    const steps = () => marketingConsultSteps(r.store, CLIENT,
      "2026-12-01-31d");
    expect(await steps()).not.toEqual([]);
    await r.say("pulled");
    expect(await steps()).toEqual([]);
  });
  it("has its open row closed, and no new one raised", async () => {
    const r = await rig();
    const held = () => marketingTalkHeldAlarm(r.store, CLIENT, r.talk,
      "t1 is held", AT);
    expect(await held()).toBe(true);
    expect(await r.rows()).toHaveLength(1);
    await r.say("pulled");
    await marketingTalkRowsOver(r.store, CLIENT, AT);
    expect(await r.rows()).toEqual([]);
    expect(await held()).toBe(true);
    expect(await r.rows()).toEqual([]);
  });
  it("keeps every open talk clocked, with a person, or gone", async () => {
    const r = await rig();
    await r.say("pulled");
    const t = await r.now();
    const gone = await marketingGoneTalks(r.store, CLIENT, [t]);
    expect([...gone]).toEqual(["t1"]);
    expect(marketingTalkWakeAt(t) !== undefined
      || marketingTalkNeedsPerson(t) || gone.has(t.id)).toBe(true);
  });
  it.each([["two slots", "rim-202702-001", "rim-202702-002"],
    ["no slot", "k1", undefined]])("leaves a talk about %s alone",
    async (_, key, piece) => {
      const r = await rig(key, piece);
      await r.say("pulled");
      expect([...await marketingGoneTalks(r.store, CLIENT, [await r.now()])])
        .toEqual([]);
    });
});
