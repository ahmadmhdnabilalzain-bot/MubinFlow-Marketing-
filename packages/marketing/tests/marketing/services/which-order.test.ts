// A run with no order over two orders' documents asks which one, in one
// row; the answer names it and the next run of that task reads it. An
// answer that names no open order is asked again, saying why. A move by
// version is asked the same way, never refused in silence.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm }
  from "../../../src/marketing/services/figures-learning";
import { marketingTalksTakeUp } from
  "../../../src/marketing/services/talks-take-up";
import { CLIENT, PERIOD, m2aRig, storeDoc, type M2aRig } from "./m2a-kit";
import { closeJob } from "./which-order-kit";

const DOC = "copy-deliverable";
const AT = "2026-12-06T09:00:00.000Z";
const J = ["C-0001-J001", "C-0001-J002"] as const;

async function twoOrders(status: string,
  more: Parameters<typeof m2aRig>[0] = {}) {
  const r = await m2aRig(more);
  for (const [i, job] of J.entries()) {
    await r.ports.store.create(CLIENT, "job", { client: CLIENT, number: job,
      n: i + 1, kind: "other", title: job, openedAt: AT,
      openedBy: { kind: "system", id: "test" } } as never);
    await storeDoc(r, DOC, 1, status, status === "signed-off" ? { signOff: {
      by: "creative-director", date: "2026-12-06" } } : {}, CLIENT, true,
    undefined,
      { jobNumber: job, key: `k${i + 1}` });
  }
  return r;
}

async function runner(r: M2aRig, agent: string, kind: string,
  artifact: string) {
  const task = { id: crypto.randomUUID(), client: CLIENT,
    agent: agent as never, artifact: artifact as never, step: kind as never,
    version: 1, todo: "Do it.", period: PERIOD, createdAt: AT,
    state: "running" as const, builtFrom: [] };
  expect(await r.ports.store.create(CLIENT, "task", task))
    .toMatchObject({ ok: true });
  const host = r.tools.forRun({ client: CLIENT, agent: task.agent, task,
    step: { kind, artifact, version: 1, period: PERIOD,
      by: agent } as never });
  return async (tool: string, more: object) => await host.call(
    tool as never, { client: CLIENT, ...more } as never) as
    { ok: boolean; code?: string; message: string };
}

const rows = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((x) => x.record)
    .filter((a) => a.subject.startsWith("which-order")) : [];
};
const answer = async (r: M2aRig, words: string) => {
  const open = (await rows(r)).find((a) => !a.answer)!;
  const got = await r.ports.store.transaction(CLIENT, async (tx) => {
    const w = await marketingAnswerAlarm(tx, CLIENT, "talk-held",
      open.subject, AT, "account-manager", { kind: "action", words });
    return { ok: true as const, w };
  });
  expect(got, JSON.stringify(got)).toMatchObject({ ok: true, w: { ok: true } });
};
const jobsRead = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  return l.ok ? l.records.map((x) => x.record.jobNumber) : [];
};

describe("which order is meant", () => {
  it("reads the named order on the next run, without asking again",
    async () => {
      const r = await twoOrders("signed-off");
      const call = await runner(r, "graphic-designer", "start",
        "design-deliverable");
      expect((await call("artifact_read", { artifact: DOC })).ok)
        .toBe(false);
      await answer(r, `${J[1]}.`);
      for (let n = 0; n < 2; n++) {
        const a = await call("artifact_read", { artifact: DOC });
        expect(a.ok, a.message).toBe(true);
      }
      expect(await jobsRead(r)).toEqual([J[1]]);
      expect(await rows(r)).toHaveLength(1);
    });
  it("asks again where the order written on the task closed since",
    async () => {
      const r = await twoOrders("signed-off");
      const call = await runner(r, "graphic-designer", "start",
        "design-deliverable");
      await call("artifact_read", { artifact: DOC });
      await answer(r, J[1]);
      expect((await call("artifact_read", { artifact: DOC })).ok)
        .toBe(true);
      await closeJob(r, J[1]);
      const a = await call("artifact_read", { artifact: DOC });
      expect(a.message).toContain("answer with the number only");
      expect(await rows(r)).toHaveLength(2);
    });
  it("asks again, saying why, for an answer naming no open order of it",
    async () => {
      const r = await twoOrders("signed-off");
      const call = await runner(r, "graphic-designer", "start",
        "design-deliverable");
      await call("artifact_read", { artifact: DOC });
      await answer(r, "C-0001-J009");
      const a = await call("artifact_read", { artifact: DOC });
      expect(a.ok).toBe(false);
      const [, second] = await rows(r);
      expect(second!.figures).toContain("C-0001-J009 is not open");
    });
  it("is one row for a move by version too, and the move follows the answer",
    async () => {
      const r = await twoOrders("in-review");
      const call = await runner(r, "creative-director", "review", DOC);
      const move = () => call("review_record",
        { ref: { artifact: DOC, version: 1 } });
      expect((await move()).message).toContain(J.join(", "));
      await move();
      expect(await rows(r)).toHaveLength(1);
      await answer(r, J[0].toLowerCase());
      expect((await move()).message).not.toContain("which order");
      expect(await rows(r)).toHaveLength(1);
    });
  it("comes back a day after an answer that solved nothing", async () => {
    const r = await twoOrders("signed-off");
    const call = await runner(r, "graphic-designer", "start",
      "design-deliverable");
    await call("artifact_read", { artifact: DOC });
    await answer(r, "the second one");
    const pass = (at: string) =>
      marketingTalksTakeUp(r.ports.store, CLIENT, at);
    await pass("2026-12-06T10:00:00.000Z");
    expect((await rows(r))[0]!.answer).toBeDefined();
    await pass("2026-12-07T10:00:00.000Z");
    const [row] = await rows(r);
    expect(row!.answer).toBeUndefined();
    expect(row!.figures).toContain('answered: "the second one"');
    await answer(r, `${J[1]}.`);
    await pass("2026-12-09T10:00:00.000Z");
    expect((await rows(r))[0]!.answer).toBeDefined();
  });
  it("closes its row once the task asks no more", async () => {
    const r = await twoOrders("signed-off");
    const call = await runner(r, "graphic-designer", "start",
      "design-deliverable");
    await call("artifact_read", { artifact: DOC });
    const l = await r.ports.store.list(CLIENT, "task");
    for (const { record, version } of l.ok ? l.records : []) {
      await r.ports.store.replace(CLIENT, "task",
        { ...record, state: "cancelled" } as never, version);
    }
    await marketingTalksTakeUp(r.ports.store, CLIENT, AT);
    expect((await rows(r))[0]!.closedAt).toBeDefined();
  });
  it("closes the row of a task that finished unanswered", async () => {
    const r = await twoOrders("signed-off");
    const call = await runner(r, "graphic-designer", "start",
      "design-deliverable");
    await call("artifact_read", { artifact: DOC });
    const l = await r.ports.store.list(CLIENT, "task");
    for (const { record, version } of l.ok ? l.records : []) {
      await r.ports.store.replace(CLIENT, "task",
        { ...record, state: "done" } as never, version);
    }
    await marketingTalksTakeUp(r.ports.store, CLIENT, AT);
    expect((await rows(r))[0]).toMatchObject({ closedAt: AT,
      closedWhy: "the task finished without this answer" });
  });
});
