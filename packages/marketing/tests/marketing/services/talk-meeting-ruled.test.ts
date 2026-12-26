// A ruling that a meeting's decisions, or an action's report, do not
// stand is never its own act: the chair files the decisions anew, the
// owner does the action again, and the other side confirms that.
import { marketingTalkDue } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  ACTIONS, CLIENT, answer, ask, close, closeMeeting,
  confirmDecisions, hold, meetingOf, moveOf, talkOf, talksOf, tasksOf,
  type Rig,
} from "./mt1-kit";
import { proposed, rig } from "./talk-probes-c";

const CHAIR = "creative-director";

/** `asker` says no three times; the manager rules it does not stand and
 * both sides confirm that ruling. */
async function ruledAgainst(r: Rig, id: string) {
  const { asker, to } = await talkOf(r, id);
  for (let n = 1; n <= 3; n += 1) {
    const host = (await moveOf(r, id, asker)).host;
    expect((await close(host, id, false, `No ${n}.`)).ok).toBe(true);
    if (n < 3) await answer(r, id, to, `Yes ${n}.`);
  }
  const ruler = (await talkOf(r, id)).ruler!;
  const out = await (await moveOf(r, id, ruler)).host.call(
    "consult_answer", { client: CLIENT, consult: id,
      answer: "Drop the second route.", stands: false });
  expect(ask(out).message ?? "").toBe("");
  for (const who of [asker, to]) {
    const host = (await moveOf(r, id, who)).host;
    expect((await close(host, id, true)).ok).toBe(true);
  }
}

describe("meeting decisions ruled against", () => {
  it("go back to the chair and are confirmed anew", async () => {
    const r = await rig();
    const id = await proposed(r);
    await ruledAgainst(r, `${id}-dec-copywriter`);
    await confirmDecisions(r, id);
    expect((await meetingOf(r, id)).state).toBe("open");
    expect(await tasksOf(r, "meeting-action")).toHaveLength(0);
    expect(await hold(r)).toContain(`${id}-dec-copywriter`);
    const redo = (await tasksOf(r, "meeting-close"))
      .find((x) => x.state === "queued")!;
    expect(redo.todo).toContain("Drop the second route.");
    const again = await closeMeeting(r, id,
      { decisions: ["Go with the first route"] });
    expect(again.message ?? "").toBe("");
    expect((await meetingOf(r, id)).state).toBe("open");
    await confirmDecisions(r, id);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.closed?.decisions).toEqual(["Go with the first route"]);
    expect(await tasksOf(r, "meeting-action"))
      .toHaveLength(ACTIONS.length);
    expect((await talksOf(r, "meeting-decisions"))
      .filter(marketingTalkDue)).toEqual([]);
  });
});

describe("an action report ruled against", () => {
  it("is done again by its owner and read by the chair", async () => {
    const r = await rig();
    const meeting = await proposed(r);
    await confirmDecisions(r, meeting);
    const id = (await talksOf(r, "meeting-action")).find((x) =>
      x.to === "copywriter")!.id;
    expect((await answer(r, id, "copywriter", "Done.")).ok).toBe(true);
    await ruledAgainst(r, id);
    let t = await talkOf(r, id);
    expect([marketingTalkDue(t), t.acted]).toEqual([true, undefined]);
    const redo = await moveOf(r, id, "copywriter");
    expect(redo.task.todo).toContain("Drop the second route.");
    const said = await answer(r, id, "copywriter", "Done again, one route.");
    expect(said.message ?? "").toBe("");
    expect(marketingTalkDue(await talkOf(r, id))).toBe(true);
    expect((await close((await moveOf(r, id, CHAIR)).host, id, true)).ok)
      .toBe(true);
    t = await talkOf(r, id);
    expect([marketingTalkDue(t), t.acted !== undefined])
      .toEqual([false, true]);
  });
});
