// The holds of a talk that is still out: the opener cannot end its task
// while the answer or the ruling is awaited, and a lost run is taken up
// at every move.
import { describe, expect, it } from "vitest";
import { marketingConsultSteps, marketingTalkHold }
  from "../../../src/marketing";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { answer, asked, call, close, done, moveOf, order, talkOf, type Rig }
  from "./talk-kit";

const BY = "marketing-strategist";
const taskOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "task", id);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** Three answers not accepted: the talk has gone up. */
async function goneUp(r: Rig) {
  const { h, id } = await asked(r);
  for (let n = 1; n <= 3; n += 1) {
    await answer(r, id, BY, `Answer ${n}.`);
    await close(r, id, "copywriter", false, `No ${n}.`);
  }
  return { h, id, ruler: (await talkOf(r, id)).ruler! };
}

describe("the opener is held while the talk is out", () => {
  it("cannot finish while the ruling is out", async () => {
    const r = await m2aRig();
    const { h } = await goneUp(r);
    expect((await done(h)).ok).toBe(false);
    expect((await taskOf(r, h.task.id)).state).toBe("blocked");
  });
  it("goes on once the ruling is in", async () => {
    const r = await m2aRig();
    const { h, id, ruler } = await goneUp(r);
    await answer(r, id, ruler, "Warm, final.");
    expect((await taskOf(r, h.task.id)).state).toBe("queued");
    await close(r, id, "copywriter", true);
    expect((await done(h)).ok).toBe(true);
  });
  it("cannot finish before an escalation is decided", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const e = await call(h.host, "escalate", { to: "creative-director",
      reason: "conflict", summary: "Two directions disagree.",
      urgent: false });
    const no = await done(h);
    expect(no.ok).toBe(false);
    expect(no.message).toContain(e.output.talk);
    expect((await taskOf(r, h.task.id)).state).toBe("blocked");
    await answer(r, e.output.talk, "creative-director", "The first.");
    expect((await taskOf(r, h.task.id)).state).toBe("queued");
  });
});

/** The next move of a talk is offered again after its run is lost. */
async function lost(r: Rig, id: string, who: string, period: string) {
  const c = await moveOf(r, id, who);
  const t = await r.ports.store.get(CLIENT, "task", c.task.id);
  if (t.ok) await r.ports.store.replace(CLIENT, "task",
    { ...t.record, state: "failed" }, t.version);
  const steps = await marketingConsultSteps(r.ports.store, CLIENT, period);
  return steps.filter((s) => s.key === id).map((s) => s.by);
}

describe("a lost run is taken up at each move", () => {
  it("answer, confirm, again and ruling", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    const p = h.task.period!;
    expect(await lost(r, id, BY, p)).toEqual([BY]);
    await answer(r, id, BY, "Warm.");
    // the opener's own task is queued again: the orchestrator runs it
    expect((await taskOf(r, h.task.id)).state).toBe("queued");
    await close(r, id, "copywriter", false, "Warm how?");
    expect(await lost(r, id, BY, p)).toEqual([BY]);
    for (let n = 2; n <= 3; n += 1) {
      await answer(r, id, BY, `Answer ${n}.`);
      await close(r, id, "copywriter", false, `No ${n}.`);
    }
    const ruler = (await talkOf(r, id)).ruler!;
    expect(await lost(r, id, ruler, p)).toEqual([ruler]);
  });
});

describe("the managing director as a party", () => {
  it("rules, and the other side must confirm too", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const e = await call(h.host, "escalate", { to: "managing-director",
      reason: "conflict", summary: "Two directions disagree.",
      urgent: false });
    expect(e.ok, e.message).toBe(true);
    const id = e.output.talk as string;
    for (let n = 1; n <= 3; n += 1) {
      await answer(r, id, "managing-director", `Answer ${n}.`);
      await close(r, id, "copywriter", false, `No ${n}.`);
    }
    expect((await talkOf(r, id)).ruler).toBe("managing-director");
    await answer(r, id, "managing-director", "The first, final.");
    expect((await close(r, id, "managing-director", true)).ok).toBe(true);
    expect((await talkOf(r, id)).state).toBe("answered");
    expect((await close(r, id, "copywriter", true)).ok).toBe(true);
    expect((await talkOf(r, id)).state).toBe("confirmed");
  });
});

describe("the delivery hold is per order", () => {
  const talk = async (r: Rig, id: string, jobNumber?: string) => {
    const made = await r.ports.store.create(CLIENT, "consult", {
      ...marketingTalkOpen({ id, client: CLIENT, channel: "consult",
        opener: "copywriter", to: BY, question: "Warm or plain?" },
      "2026-12-01T00:00:00Z"), ...(jobNumber ? { jobNumber } : {}) });
    expect(made.ok, made.ok ? "" : made.message).toBe(true);
  };
  const held = (r: Rig, job: string) =>
    marketingTalkHold(r.ports.store, CLIENT, job);
  it("does not hold one order for another's talk", async () => {
    const r = await m2aRig();
    await talk(r, "t-b", "C-0001-J002");
    expect(await held(r, "C-0001-J001")).toBeNull();
    expect(await held(r, "C-0001-J002")).toContain("C-0001-J002");
  });
  it("holds no order where the talk tells none", async () => {
    const r = await m2aRig();
    await talk(r, "t-x");
    expect(await held(r, "C-0001-J001")).toBeNull();
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain("t-x");
  });
  it("lets an order with no job yet by another job's talk, or one that "
    + "names nothing", async () => {
    const r = await m2aRig();
    await talk(r, "t-b", "C-0001-J002");
    await talk(r, "t-x");
    expect(await marketingTalkHold(r.ports.store, CLIENT, undefined,
      "order-new")).toBeNull();
  });
  it("records the order of the task that opened it", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    await order(r, "C-0001-J002");
    const host = r.tools.forRun({ client: CLIENT, agent: "copywriter" as never,
      task: { ...h.task, jobNumber: "C-0001-J002" }, step: h.step });
    const a = await call(host, "consult", { to: BY, question: "Warm?" });
    expect((await talkOf(r, a.output.consult)).jobNumber)
      .toBe("C-0001-J002");
  });
});
