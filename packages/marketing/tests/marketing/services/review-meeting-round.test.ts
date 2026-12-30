// A round's task speaks in its own round: a late task of an earlier
// round never takes the place of a later one.
import { describe, expect, it } from "vitest";
import {
  CLIENT, actAs, ask, callIdeas, closeMeeting, meetingOf, meetingRig,
  tasksOf, walk, type Rig,
} from "./mt1-kit";

const again = async (r: Rig, id: string) => {
  const a = await closeMeeting(r, id,
    { again: "No date yet.", decisions: [], actions: [] });
  expect(a.ok, a.message).toBe(true);
};

const hostOf = (r: Rig, id: string) => tasksOf(r).then((all) => {
  const task = all.find((t) => t.id === id)!;
  return r.tools.forRun({ client: CLIENT, agent: task.agent,
    task: { ...task, state: "running" as const }, step: { kind: "start",
      artifact: "meeting-notes", version: 1, period: task.period,
      by: task.agent, key: task.key! } });
});

describe("meeting_contribute by round", () => {
  it("refuses a round 2 task once round 3 is open", async () => {
    const r = await meetingRig(undefined, { silentClose: true });
    const { id } = await callIdeas(r);
    await walk(r);
    await again(r, id);
    const second = (await tasksOf(r, "meeting-r2"))
      .find((t) => t.agent === "copywriter")!;
    await walk(r);
    await again(r, id);
    expect((await meetingOf(r, id)).rounds).toBe(3);
    const stale = ask(await (await hostOf(r, second.id)).call(
      "meeting_contribute",
      { client: CLIENT, meeting: id, text: "Old round words" }));
    expect(stale.ok).toBe(false);
    expect((await meetingOf(r, id)).contributions
      .filter((c) => c.round === 3)).toEqual([]);
    // the round's own task still speaks
    const own = await actAs(r, "graphic-designer", "meeting-r2");
    expect(own).toBeDefined();
  });
});
