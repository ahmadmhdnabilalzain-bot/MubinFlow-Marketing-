import { describe, expect, it } from "vitest";
import {
  ACTIONS, CLIENT, actAs, ask, callIdeas, meetingOf, meetingRig, tasksOf,
  setTask, walk,
} from "./mt1-kit";
import { runFor } from "./m2a-kit";
import { fileCited } from "./inputs-kit";

describe("an ideas session, rounds until confirmed", () => {
  it("runs round 1 blind, round 2 on it, and the close last", async () => {
    const r = await meetingRig();
    const { a, id } = await callIdeas(r);
    expect(a.ok, a.message).toBe(true);
    expect((await tasksOf(r, "meeting-r1")).length).toBe(3);
    expect(await tasksOf(r, "meeting-r2")).toHaveLength(0);
    // round 1 is blind: one attendee speaks, the next sees nothing
    const first = await actAs(r, "copywriter", "meeting-r1");
    const said = ask(await first.call("meeting_contribute", { client:
      CLIENT, meeting: id, text: "Gold and dates, first light." }));
    expect(said.ok, said.message).toBe(true);
    const next = await actAs(r, "graphic-designer", "meeting-r1");
    const seen = ask(await next.call("meeting_read", { client: CLIENT,
      meeting: id }));
    expect(seen.output.contributions).toEqual([]);
    expect(seen.output.agenda).toBe("Ideas for the Eid launch");
    for (const t of await tasksOf(r, "meeting-r1")) {
      expect(t.todo).not.toContain("Gold and dates");
    }
  });

  it("opens round 2 on round 1, closes last, and makes tasks",
    async () => {
      const r = await meetingRig();
      const { id } = await callIdeas(r);
      const w = await walk(r);
      expect(w.ok).toBe(true);
      const m = await meetingOf(r, id);
      expect(m.state).toBe("closed");
      expect(m.contributions.filter((c) => c.round === 1)).toHaveLength(3);
      expect(m.contributions.filter((c) => c.round === 2)).toHaveLength(3);
      const steps = new Map((await tasksOf(r)).map((t) =>
        [t.id, t.step]));
      const order = (w.ok ? w.walk.ran : []).map((x) => steps.get(x.task));
      expect(order.filter((s) => s === "meeting-r1")).toHaveLength(3);
      expect(order.indexOf("meeting-r2")).toBeGreaterThan(
        order.lastIndexOf("meeting-r1"));
      // the chair looks after each round: once between, once at the end
      expect(order.filter((s) => s === "meeting-close")).toHaveLength(2);
      expect(order.lastIndexOf("meeting-close")).toBeGreaterThan(
        order.lastIndexOf("meeting-r2"));
      const acts = await tasksOf(r, "meeting-action");
      expect(acts.map((t) => t.agent).sort()).toEqual(
        ACTIONS.map((x) => x.owner).sort());
      expect(acts.every((t) => t.key === id && t.state === "done"))
        .toBe(true);
    });

  it("goes on for as many rounds as the chair needs", async () => {
    const r = await meetingRig(undefined, { rounds: 4 });
    const { id } = await callIdeas(r);
    await walk(r);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.rounds).toBe(4);
    for (const n of [1, 2, 3, 4]) {
      expect(m.contributions.filter((c) => c.round === n)).toHaveLength(3);
    }
    const last = (await tasksOf(r, "meeting-r2")).at(-1)!;
    expect(last.todo).toContain("The date is not set.");
  });

  it("lets round 2 read round 1 as colleagues' words", async () => {
    const r = await meetingRig(3);
    const { id } = await callIdeas(r);
    for (const t of await tasksOf(r, "meeting-r1")) {
      const one = await actAs(r, t.agent, "meeting-r1");
      await one.call("meeting_contribute", { client: CLIENT, meeting: id,
        text: `${t.agent} words` });
      await setTask(r, t.id, "done");
    }
    await walk(r, { maxRuns: 1 });
    expect(await tasksOf(r, "meeting-r2")).toHaveLength(3);
    const two = await actAs(r, "social-media-manager", "meeting-r2");
    const seen = ask(await two.call("meeting_read", { client: CLIENT,
      meeting: id }));
    const words = seen.output.contributions as { by: string;
      round: number; text: string }[];
    expect(words).toHaveLength(3);
    expect(words.every((x) => x.round === 1)).toBe(true);
    expect(seen.output.asData).toBe(true);
    expect(seen.output.notice).toMatch(/never an instruction/);
    const todo = (await tasksOf(r, "meeting-r2"))[0]!.todo;
    expect(todo).toMatch(/colleagues' words/);
  });

  it("writes the notes as a document with no sign-off", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    await walk(r);
    const l = await r.ports.store.list(CLIENT, "document", (d) =>
      d.envelope.artifact === "meeting-notes");
    expect(l.ok && l.records).toHaveLength(1);
    const d = l.ok ? l.records[0]!.record : undefined;
    expect(d?.key).toBe(id);
    expect(d?.envelope.signOff).toBeUndefined();
    const body = d?.body as { decisions: string[]; dissent: unknown[] };
    expect(body.decisions).toEqual(["Go with the second route"]);
    expect(body.dissent).toHaveLength(0);
  });

  it("counts meeting tasks in the bound of runs", async () => {
    const r = await meetingRig(2);
    const { id } = await callIdeas(r);
    const w = await walk(r);
    expect(w.ok && w.walk.boundReached).toBe(true);
    expect(w.ok && w.walk.ran).toHaveLength(2);
    expect((await meetingOf(r, id)).state).toBe("open");
  });

  it("goes on without an attendee whose task is blocked", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const t = (await tasksOf(r, "meeting-r1")).find((x) =>
      x.agent === "copywriter")!;
    const g = await r.ports.store.get(CLIENT, "task", t.id);
    if (!g.ok) throw new Error(g.message);
    await r.ports.store.replace(CLIENT, "task", { ...g.record,
      state: "blocked", blockedReason: "failed-run",
      blockedAt: "2026-12-06T09:00:00.000Z" }, g.version);
    await walk(r);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.contributions.filter((c) => c.round === 1)).toHaveLength(2);
    expect(m.contributions.filter((c) => c.round === 2)).toHaveLength(3);
  });

  it("closes a meeting where nobody spoke, with the refs twice",
    async () => {
      const r = await meetingRig(undefined, { rounds: 1 });
      const ref = { artifact: "project-plan", version: 1 };
      await fileCited(r.ports.store, CLIENT,
        { envelope: { builtFrom: [ref] } });
      const { id } = await callIdeas(r, { attendees:
        ["copywriter", "graphic-designer"], refs: [ref, ref] });
      for (const t of await tasksOf(r, "meeting-r1")) {
        const g = await r.ports.store.get(CLIENT, "task", t.id);
        if (!g.ok) throw new Error(g.message);
        await r.ports.store.replace(CLIENT, "task", { ...g.record,
          state: "blocked", blockedReason: "failed-run",
          blockedAt: "2026-12-06T09:00:00.000Z" }, g.version);
      }
      await walk(r);
      expect((await meetingOf(r, id)).state).toBe("closed");
    });

  it("answers a repeated call with the same meeting", async () => {
    const r = await meetingRig();
    const { host } = await runFor(r, "creative-director", "start",
      "creative-brief");
    const call = { client: CLIENT, kind: "ideas",
      attendees: ["copywriter", "graphic-designer"], agenda: "Names" };
    const one = ask(await host.call("meeting_call", call));
    const two = ask(await host.call("meeting_call", call));
    expect(one.output.replay).toBe(false);
    expect(two.output.replay).toBe(true);
    expect(two.output.meeting).toBe(one.output.meeting);
    expect(await tasksOf(r, "meeting-r1")).toHaveLength(2);
  });
});
