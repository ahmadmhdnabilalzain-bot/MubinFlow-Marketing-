// The ruling manager's task holds the signed brief, the client's own
// words, the work and the whole talk: proved for every app channel of
// org/talk-channels.json, so a new one is covered by itself.
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  marketingTalkForced, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import { marketingTalksTakeUp } from
  "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig, PERIOD, runFor } from "./m2a-kit";
import { order, type Rig } from "./talk-kit";

const CHANNELS = (JSON.parse(readFileSync(path.resolve(
  import.meta.dirname, "../../../../../org/talk-channels.json"), "utf8"))
  .channels as { id: string; road: string; built: boolean }[])
  .filter((c) => c.road === "app" && c.built).map((c) => c.id);
/** A channel whose talks are stored under another name (talks-alarm). */
const STORED: Record<string, string> = { "alarm-up": "escalation" };
const AT = "2026-12-05T08:00:00.000Z";
const WORDS = "Keep it warm, we are a family bakery.";
const QUESTION = "May the offer name a price?";

async function said(r: Rig) {
  const w = await r.ports.store.create(CLIENT, "intake-chat", {
    client: CLIENT, order: "o-1", service: "organic-social",
    status: "open", scenario: null, turns: [{ from: "client",
      text: WORDS, at: AT }], benchmarks: [], brief: {}, floor: {},
    briefVersion: 0, uploads: [], study: null, ready: false,
    startedAt: AT } as never);
  if (!w.ok) throw new Error(w.message);
}

/** The talk as it goes up, followed; then the ruler's own instruction. */
async function goesUp(r: Rig, i: Partial<Parameters<
  typeof marketingTalkOpen>[0]> & { id: string; channel: never;
    ref?: object }) {
  const t = marketingTalkForced(marketingTalkOpen({ client: CLIENT,
    opener: "copywriter", to: "marketing-strategist",
    question: QUESTION, ...i } as never, AT));
  const out = await r.ports.store.transaction(CLIENT, async (tx) => {
    const made = await tx.create(CLIENT, "consult", t);
    const got = await tx.get(CLIENT, "consult", t.id);
    if (!made.ok || !got.ok) throw new Error("no talk");
    const bad = await marketingTalkFollow(tx as never, got.record,
      got.version, { now: AT, period: PERIOD });
    return bad ?? { ok: true as const };
  });
  if (!out.ok) return { fault: out.message, todo: "" };
  const s = await r.ports.store.get(CLIENT, "consult", t.id);
  const at = s.ok ? (s.record as MarketingTalk).consultTask : "";
  const task = await r.ports.store.get(CLIENT, "task", at);
  return { fault: "", todo: task.ok ? task.record.todo : "" };
}

async function asking(r: Rig) {
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  return h.task;
}

const told = async (r: Rig) => {
  const l = await r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((x) => x.record.figures) : [];
};

describe("the ruling manager's task", () => {
  it.each(CHANNELS)("%s shows brief, words, work and talk", async (c) => {
    const r = await m2aRig();
    await said(r);
    const task = await asking(r);
    const got = await goesUp(r, { id: `talk-${c}`, channel:
      (STORED[c] ?? c) as never, askerTask: task.id });
    expect(got.fault).toBe("");
    for (const part of ["No order is tied to this.", WORDS,
      "not filed yet", task.todo, QUESTION]) {
      expect(got.todo, part).toContain(part);
    }
  });
  it.each(CHANNELS)("%s rules on a client who never wrote", async (c) => {
    const r = await m2aRig();
    const task = await asking(r);
    const got = await goesUp(r, { id: `talk-${c}`, channel:
      (STORED[c] ?? c) as never, askerTask: task.id });
    expect(got.todo).toContain("The client has written nothing in the "
      + "chat; their answers stand in the brief.");
  });
  it.each(CHANNELS)("%s is held where the work is gone", async (c) => {
    const r = await m2aRig();
    const got = await goesUp(r, { id: `talk-${c}`, channel:
      (STORED[c] ?? c) as never, askerTask: "task-gone" });
    expect(got.todo).toBe("");
    expect(await told(r)).toHaveLength(1);
  });
  it("shows the order's signed brief and the documents named", async () => {
    const r = await m2aRig();
    await said(r);
    await order(r, "C-0001-J001");
    const docs = await r.ports.store.list(CLIENT, "document");
    if (!docs.ok) throw new Error(docs.message);
    const brief = docs.records[0]!.record;
    const got = await goesUp(r, { id: "talk-named", channel:
      "consult" as never, jobNumber: "C-0001-J001",
      ref: { artifact: "client-brief", version: 1 } });
    expect(got.fault).toBe("");
    expect(got.todo).toContain(JSON.stringify(brief.body));
    expect(got.todo).not.toContain("No order is tied");
  });
  it("holds with one alarm where the brief cannot be read, and takes "
    + "it up by itself once it can", async () => {
    const r = await m2aRig();
    // a job on file with no brief yet
    const job = await r.ports.store.create(CLIENT, "job", { client: CLIENT,
      number: "C-0001-J002", n: 2, kind: "website", title: "Order",
      openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
    expect(job.ok).toBe(true);
    const got = await goesUp(r, { id: "talk-lost", channel:
      "consult" as never, jobNumber: "C-0001-J002" });
    expect(got.todo).toBe("");
    const pass = () => marketingTalksTakeUp(r.ports.store, CLIENT, AT);
    expect(await pass()).toBe(0);
    expect(await told(r)).toEqual([expect.stringContaining(
      "no signed brief")]);
    const docs = await r.ports.store.list(CLIENT, "document");
    if (!docs.ok) throw new Error(docs.message);
    const put = await r.ports.store.create(CLIENT, "document",
      { ...docs.records[0]!.record, jobNumber: "C-0001-J002" });
    expect(put.ok, put.ok ? "" : put.message).toBe(true);
    expect(await pass()).toBe(1);
    const s = await r.ports.store.get(CLIENT, "consult", "talk-lost");
    if (!s.ok) throw new Error(s.message);
    const task = await r.ports.store.get(CLIENT, "task",
      s.record.consultTask);
    expect(task.ok ? task.record.todo : "").toContain("The signed brief");
    expect((await told(r)).length).toBe(1);
  });
  it("is held, told, where the asking task is gone", async () => {
    const r = await m2aRig();
    const got = await goesUp(r, { id: "talk-gone", channel:
      "consult" as never, askerTask: "task-gone" });
    expect(got.todo).toBe("");
    expect(await told(r)).toEqual([expect.stringContaining(
      "the work is gone")]);
  });
  it("takes the raised matter as the work of a talk of no task",
    async () => {
      const r = await m2aRig();
      await said(r);
      const got = await goesUp(r, { id: "talk-alarm", channel:
        "escalation" as never });
      expect(got.fault).toBe("");
      expect(got.todo).toContain("The matter, as it was raised");
    });
});
