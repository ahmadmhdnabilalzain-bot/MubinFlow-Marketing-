// A task that carries an open talk is cancelled: the talk neither stays
// open for ever nor closes by itself. Its opener is asked, and confirms
// the cancellation or opens the matter again.
import { describe, expect, it } from "vitest";
import { MARKETING_TALK_CHANNELS } from "@payroll/contract";
import { marketingTalkOpen, marketingTalkWaits }
  from "@payroll/engine/marketing";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import {
  answer, asked, call, close, talkOf, type Rig,
} from "./talk-kit";
import { rule } from "./refused-kit";
import * as mt1 from "./mt1-kit";
import { proposed, rig } from "./talk-probes-c";

const WHY = "The client dropped the offer";
const hold = (r: Rig) => marketingTalkHold(r.ports.store, CLIENT);

async function cancel(r: Rig, task: string) {
  const pm = await runFor(r, "project-manager", "start", "project-plan");
  const a = await call(pm.host, "task_update",
    { task, status: "cancelled", note: WHY });
  expect(a.ok, a.message).toBe(true);
}
const stateOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "task", id);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** The opener is the only one asked, on a queued task of its own. */
async function askedOpener(r: Rig, id: string, gone: string) {
  const t = await talkOf(r, id);
  expect(marketingTalkWaits(t)).toEqual([t.asker]);
  expect(t.askerTask).not.toBe(gone);
  const task = await stateOf(r, t.askerTask);
  expect([task.agent, task.state]).toEqual([t.asker, "queued"]);
  expect(t.turns.at(-1)).toMatchObject({ by: "project-manager",
    kind: "cancel" });
  // the seat's own words, and nothing written in its name
  expect(t.turns.at(-1)!.text).toBe(WHY);
  expect(t.cancelled).toMatchObject({ by: "project-manager" });
  const told = await stateOf(r, t.askerTask);
  expect(told.todo).toContain("cancelled by project-manager");
  expect((await stateOf(r, gone)).state).toBe("cancelled");
  return t;
}
const settle = async (r: Rig, id: string, by: string, settled: boolean) => {
  const a = await close(r, id, by, settled,
    settled ? "The cancellation stands." : "The offer still needs it.");
  expect(a.ok, a.message).toBe(true);
};

describe("the opener's task is cancelled mid-talk", () => {
  it("asks the opener, holds delivery, ends only on its word", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    const theirs = (await talkOf(r, id)).consultTask;
    await cancel(r, h.task.id);
    const t = await askedOpener(r, id, h.task.id);
    expect(t.state).toBe("answered");
    expect(await hold(r)).toContain(id);
    expect((await stateOf(r, theirs)).state).toBe("done");
    await settle(r, id, "copywriter", true);
    expect((await talkOf(r, id)).state).toBe("confirmed");
    expect(await hold(r)).toBeNull();
  });
  it("opens the matter again with the colleague", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    await cancel(r, h.task.id);
    await settle(r, id, "copywriter", false);
    const t = await talkOf(r, id);
    expect([t.state, marketingTalkWaits(t)])
      .toEqual(["open", ["marketing-strategist"]]);
    expect((await stateOf(r, t.consultTask)).state).toBe("queued");
    expect((await answer(r, id, "marketing-strategist", "Warm.")).ok)
      .toBe(true);
    await settle(r, id, "copywriter", true);
    expect((await talkOf(r, id)).state).toBe("confirmed");
  });
  async function several() {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const a = await call(h.host, "consult", { question: "Which tone?",
      to: ["marketing-strategist", "creative-director"] });
    await cancel(r, h.task.id);
    const ids = a.output.consults as string[];
    const tasks = new Set<string>();
    for (const id of ids) {
      tasks.add((await askedOpener(r, id, h.task.id)).askerTask);
    }
    expect(tasks.size).toBe(1);
    const queued = await r.ports.store.list(CLIENT, "task", (t) =>
      t.agent === "copywriter" && t.state === "queued");
    expect(queued.ok && queued.records).toHaveLength(1);
    return { r, ids };
  }
  it("asks once for a question put to several", async () => {
    const { r, ids } = await several();
    await settle(r, ids[0]!, "copywriter", true);
    for (const id of ids) {
      expect((await talkOf(r, id)).state).toBe("confirmed");
    }
    expect(await hold(r)).toBeNull();
  });
  it("opens the matter again with all of them", async () => {
    const { r, ids } = await several();
    await settle(r, ids[0]!, "copywriter", false);
    for (const id of ids) {
      const t = await talkOf(r, id);
      expect([t.state, marketingTalkWaits(t)]).toEqual(["open", [t.to]]);
      expect((await stateOf(r, t.consultTask)).state).toBe("queued");
    }
  });
  it("is not reopened by a talk its run still tries to open", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    await cancel(r, h.task.id);
    const a = await call(h.host, "consult",
      { to: "marketing-strategist", question: "Which tone?" });
    expect(a.ok).toBe(false);
    expect((await stateOf(r, h.task.id)).state).toBe("cancelled");
  });
});

describe("the answerer's task is cancelled mid-talk", () => {
  async function action(r: Rig) {
    const meeting = await proposed(r);
    await mt1.confirmDecisions(r, meeting);
    const id = `${meeting}-act-0`;
    return { id, task: (await talkOf(r, id)).consultTask };
  }
  it("asks the chair about an action's cancelled task", async () => {
    const r = await rig();
    const { id, task } = await action(r);
    await cancel(r, task);
    await askedOpener(r, id, task);
    await settle(r, id, "creative-director", true);
    expect((await talkOf(r, id)).state).toBe("confirmed");
  });
  it("is taken up by the orchestrator and confirmed", async () => {
    const r = await rig();
    const { id, task } = await action(r);
    await cancel(r, task);
    expect((await mt1.walk(r)).ok).toBe(true);
    const t = await talkOf(r, id);
    expect(t.state).toBe("confirmed");
    expect(t.turns.at(-1)).toMatchObject({ by: "creative-director",
      kind: "confirm" });
  });
  it("resumes an opener that waits on an escalated matter", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const e = await call(h.host, "escalate", { to: "creative-director",
      reason: "conflict", summary: "Two directions disagree.",
      urgent: false });
    const id = e.output.talk as string;
    const theirs = (await talkOf(r, id)).consultTask;
    await cancel(r, theirs);
    const t = await talkOf(r, id);
    expect(marketingTalkWaits(t)).toEqual(["copywriter"]);
    await settle(r, id, "copywriter", false);
    const again = await talkOf(r, id);
    expect(again.consultTask).not.toBe(theirs);
    expect((await stateOf(r, again.consultTask)).state).toBe("queued");
  });
});

describe("every app channel", () => {
  /** A talk of `channel` that the copywriter's work task carries. */
  async function carried(channel: (typeof MARKETING_TALK_CHANNELS)[number]) {
    const r = channel === "meeting-decisions" ? await rig()
      : await m2aRig();
    const meeting = channel === "meeting-decisions" ? await proposed(r) : "";
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const id = meeting === "" ? `cancel-${channel}`
      : `${meeting}-dec-copywriter`;
    const had = await r.ports.store.get(CLIENT, "consult", id);
    const talk = had.ok ? { ...had.record, askerTask: h.task.id }
      : marketingTalkOpen({ id, client: CLIENT, channel,
        opener: "copywriter", to: "creative-director",
        question: "Is the offer as agreed?", askerTask: h.task.id,
        consultTask: "none" }, "2026-12-06T09:00:00.000Z");
    const w = had.ok
      ? await r.ports.store.replace(CLIENT, "consult", talk, had.version)
      : await r.ports.store.create(CLIENT, "consult", talk);
    expect(w.ok).toBe(true);
    return { r, id, task: h.task.id };
  }
  it.each(MARKETING_TALK_CHANNELS)("%s", async (channel) => {
    const a = await carried(channel);
    await cancel(a.r, a.task);
    await askedOpener(a.r, a.id, a.task);
    await settle(a.r, a.id, "copywriter", true);
    expect((await talkOf(a.r, a.id)).state).toBe("confirmed");
    const b = await carried(channel);
    await cancel(b.r, b.task);
    await settle(b.r, b.id, "copywriter", false);
    expect((await talkOf(b.r, b.id)).state).toBe("open");
  }, 30000);
});

describe("work ruled not to stand whose task is cancelled", () => {
  it("is still held once everyone confirmed, with no redo bought",
    async () => {
      const r = await m2aRig();
      const { h, id } = await asked(r);
      await answer(r, id, "marketing-strategist", "Warm.");
      for (let n = 1; n <= 3; n += 1) {
        await close(r, id, "copywriter", false, `Not yet ${n}.`);
        if (!(await talkOf(r, id)).ruler) {
          await answer(r, id, "marketing-strategist", `A${n}.`);
        }
      }
      const ruler = (await talkOf(r, id)).ruler!;
      expect((await rule(r, id, ruler, { stands: false })).ok).toBe(true);
      await cancel(r, h.task.id);
      for (const who of marketingTalkWaits(await talkOf(r, id))) {
        await close(r, id, who, true, "Understood.");
      }
      const t = await talkOf(r, id);
      expect(t.stands).toBe(false);
      expect(await hold(r)).toContain(id);
    });
});
