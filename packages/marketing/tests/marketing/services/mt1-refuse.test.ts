import { describe, expect, it } from "vitest";
import {
  ACTIONS, CLIENT, actAs, ask, callIdeas, meetingOf, meetingRig, tasksOf,
  walk, confirmDecisions, type Rig,
  closeMeeting,
} from "./mt1-kit";
import { runFor } from "./m2a-kit";

const call = async (r: Rig, agent: string, o: Record<string, unknown>) => {
  const { host } = await runFor(r, agent, "start", "creative-brief");
  return ask(await host.call("meeting_call", { client: CLIENT,
    kind: "ideas", attendees: ["copywriter", "graphic-designer"],
    agenda: "Names", ...o }));
};
const closeIn = (id: string, o: Record<string, unknown> = {}) => ({
  client: CLIENT, meeting: id, decisions: ["Done"], actions: [],
  ...o });

describe("meeting_call refuses", () => {
  it("another client", async () => {
    const r = await meetingRig();
    const a = await call(r, "creative-director", { client: "other-co" });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^other-client/);
  });
  it.each([
    ["copywriter", "ideas"], ["creative-director", "kickoff"],
    ["account-manager", "kickoff"], ["project-manager", "ideas"],
    ["creative-director", "retro"], ["project-manager", "retro"],
  ])("%s calling a %s meeting", async (agent, kind) => {
    const r = await meetingRig();
    const a = await call(r, agent, { kind });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^not-your-task/);
  });
  it.each([
    ["project-manager", "kickoff"], ["project-manager", "wip"],
    ["account-manager", "wip"], ["creative-director", "creative-review"],
    ["operations-manager", "retro"],
  ])("lets %s call a %s meeting", async (agent, kind) => {
    const r = await meetingRig();
    const a = await call(r, agent, { kind });
    expect(a.ok, a.message).toBe(true);
  });
  it.each([
    ["no attendee", []],
    ["an attendee twice", ["copywriter", "copywriter"]],
  ])("%s", async (_n, attendees) => {
    const r = await meetingRig();
    const a = await call(r, "creative-director", { attendees });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^bad-input/);
  });
  it("takes seven attendees (rule 4za)", async () => {
    const r = await meetingRig();
    const a = await call(r, "creative-director", { attendees: [
      "copywriter", "graphic-designer", "social-media-manager",
      "seo-specialist", "ppc-specialist", "cro-specialist",
      "web-developer"] });
    expect(a.ok, a.message).toBe(true);
  });
  it("the chair as an attendee", async () => {
    const r = await meetingRig();
    const a = await call(r, "creative-director", { attendees:
      ["creative-director", "copywriter"] });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/chair is not an attendee/);
  });
  it("no count of rounds; a long agenda is taken (rule 4za)", async () => {
    const r = await meetingRig();
    expect((await call(r, "creative-director", { rounds: 3 })).ok)
      .toBe(false);
    const long = await call(r, "creative-director",
      { agenda: "x".repeat(900) });
    expect(long.ok, long.message).toBe(true);
  });
});

describe("meeting_close with `again`", () => {
  it("refuses it beside decisions, and takes it alone", async () => {
    const r = await meetingRig(undefined, { silentClose: true });
    const { id } = await callIdeas(r);
    await walk(r);
    const bad = await closeMeeting(r, id, { again: "No date yet." });
    expect(bad.ok).toBe(false);
    expect(bad.message).toMatch(/not both/);
    const good = await closeMeeting(r, id,
      { again: "No date yet.", decisions: [], actions: [] });
    expect(good.ok, good.message).toBe(true);
    expect((await meetingOf(r, id)).rounds).toBe(2);
  });
});

describe("meeting_contribute refuses", () => {
  it("a non-attendee, twice in a round, and after close", async () => {
    const r = await meetingRig(undefined, { rounds: 1 });
    const { id } = await callIdeas(r);
    const out = await runFor(r, "seo-specialist", "start", "creative-brief");
    const no = ask(await out.host.call("meeting_contribute", { client:
      CLIENT, meeting: id, text: "Me too" }));
    expect(no.message).toMatch(/^not-your-document/);
    const cw = await actAs(r, "copywriter", "meeting-r1");
    const body = { client: CLIENT, meeting: id, text: "One" };
    expect(ask(await cw.call("meeting_contribute", body)).ok).toBe(true);
    const twice = ask(await cw.call("meeting_contribute", body));
    expect(twice.message).toMatch(/^already-decided/);
    await walk(r);
    expect((await meetingOf(r, id)).state).toBe("closed");
    const late = ask(await cw.call("meeting_contribute", body));
    expect(late.message).toMatch(/^already-decided/);
  });
  it("another client; long words and six ideas pass (4za)", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const cw = await actAs(r, "copywriter", "meeting-r1");
    const other = ask(await cw.call("meeting_contribute", { client:
      "other-co", meeting: id, text: "x" }));
    expect(other.message).toMatch(/^other-client/);
    const long = ask(await cw.call("meeting_contribute", { client: CLIENT,
      meeting: id, text: "x".repeat(900),
      ideas: ["a", "b", "c", "d", "e", "f"] }));
    expect(long.ok, long.message).toBe(true);
  });
  it("an attendee outside their own task for the meeting", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const own = await runFor(r, "copywriter", "start", "creative-brief");
    const a = ask(await own.host.call("meeting_contribute", { client:
      CLIENT, meeting: id, text: "From elsewhere" }));
    expect(a.message).toMatch(/^not-your-task/);
  });
});

describe("meeting_close refuses", () => {
  it("a close before the last round is in", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const chair = await runFor(r, "creative-director", "start",
      "creative-brief");
    const a = ask(await chair.host.call("meeting_close", closeIn(id)));
    expect(a.message).toMatch(/^not-ready/);
  });
  it("one who is not the chair, and a second close", async () => {
    const r = await meetingRig(undefined, { rounds: 1 });
    const { id } = await callIdeas(r);
    await walk(r);
    const cw = await runFor(r, "copywriter", "start", "creative-brief");
    expect(ask(await cw.host.call("meeting_close", closeIn(id))).message)
      .toMatch(/^not-your-task/);
    const chair = await runFor(r, "creative-director", "start",
      "creative-brief");
    expect(ask(await chair.host.call("meeting_close", closeIn(id))).message)
      .toMatch(/^already-decided/);
  });
  it("an action owner who is not an agent, a past date, a stranger",
    async () => {
      const r = await meetingRig(undefined, { rounds: 1 });
      const { id } = await callIdeas(r);
      await walk(r, { maxRuns: 3 });
      const chair = await runFor(r, "creative-director", "start",
        "creative-brief");
      const w = (o: Record<string, unknown>) => chair.host.call(
        "meeting_close", closeIn(id, o));
      const person = ask(await w({ actions: [{ owner: { person: "Sam" },
        what: "Call", due: "2026-12-20" }] }));
      expect(person.message).toMatch(/owner is an agent/);
      const client = ask(await w({ actions: [{ owner: "client",
        what: "Call", due: "2026-12-20" }] }));
      expect(client.ok).toBe(false);
      const past = ask(await w({ actions: [{ owner: "copywriter",
        what: "Call", due: "2020-01-01" }] }));
      expect(past.message).toMatch(/before today/);
      expect((await meetingOf(r, id)).state).toBe("open");
      expect(await tasksOf(r, "meeting-action")).toHaveLength(0);
      // eleven decisions: the old ceiling of ten is gone (rule 4za)
      const ok = ask(await w({ actions: ACTIONS,
        decisions: Array(11).fill("d") }));
      expect(ok.ok, ok.message).toBe(true);
      expect((await meetingOf(r, id)).state).toBe("open");
      await confirmDecisions(r, id);
      expect((await meetingOf(r, id)).state).toBe("closed");
      const acts = await tasksOf(r, "meeting-action");
      expect(acts).toHaveLength(ACTIONS.length);
      expect(acts.every((t) => t.state === "queued" && t.key === id))
        .toBe(true);
    });
});

describe("meeting_read refuses", () => {
  it("a task that is not the meeting's", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const own = await runFor(r, "copywriter", "start", "creative-brief");
    const a = ask(await own.host.call("meeting_read", { client: CLIENT,
      meeting: id }));
    expect(a.message).toMatch(/^not-your-task/);
  });
});
