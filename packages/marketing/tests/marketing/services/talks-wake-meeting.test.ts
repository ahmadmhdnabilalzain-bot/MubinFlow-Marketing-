// The two meeting channels come back by themselves, from a meeting the
// product itself ran: the chair calls it, a side says nothing, the timer
// asks it once, and its words close the talk.
import { describe, expect, it } from "vitest";
import {
  marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingWakeClient } from
  "../../../src/marketing/services/talks-ask";
import {
  callIdeas, CLIENT, closeMeeting, meetingOf, meetingRig, talksOf, walk,
  type Play, type Rig,
} from "./mt1-kit";
import { rowOpens } from "./talk-row-kit";

const HOUR = 3_600_000;

/** The host's timer, `hours` after the rig's own time. */
async function pass(r: Rig, hours: number) {
  const now = await r.ports.clock.now();
  if (!now.ok) throw new Error("no clock");
  const instant = new Date(Date.parse(now.instant) + hours * HOUR)
    .toISOString();
  return marketingWakeClient({ ports: { ...r.ports,
    clock: { ...r.ports.clock,
      now: async () => ({ ok: true as const, instant }) } },
  options: {}, owner: "wake", deps: { run: r.host.capabilities.run,
    tools: r.tools, meter: r.meter } }, CLIENT);
}

const counts = async (r: Rig) => {
  const d = await r.ports.store.list(CLIENT, "document");
  return d.ok ? d.records.map((x) => x.record.envelope.artifact) : [];
};
// once a meeting is held, its talks add none but the meeting's notes
const others = (all: string[]) => all.filter((a) => a !== "meeting-notes");
const open = async (r: Rig, channel: string) =>
  (await talksOf(r, channel)).filter((t) => t.state !== "confirmed");

/** A meeting run to the chair's close with nobody answering talks. */
async function heldMeeting() {
  const play: Play = { silentClose: true, withhold: true };
  const r = await meetingRig(undefined, play);
  const { a, id } = await callIdeas(r);
  expect(a.ok).toBe(true);
  await walk(r);
  expect((await closeMeeting(r, id)).ok).toBe(true);
  await walk(r);
  return { r, id, play };
}

/** Timer passes, an hour apart, until no talk of `channel` is open. */
async function until(r: Rig, channel: string, from: number) {
  for (let h = from; h < from + 60; h += 1) {
    if ((await open(r, channel)).length === 0) return h;
    await pass(r, h);
  }
  return from + 60;
}

describe("a meeting's decisions and actions come back", () => {
  it("asks the silent sides and closes the meeting on their yes",
    async () => {
      const { r, id, play } = await heldMeeting();
      const notes = await counts(r);
      const talks = await open(r, "meeting-decisions");
      expect(talks.length).toBeGreaterThan(0);
      for (const t of talks) {
        expect(marketingTalkWakeAt(t)).toBeDefined();
      }
      play.withhold = false;
      await until(r, "meeting-decisions", 1);
      expect(await open(r, "meeting-decisions")).toEqual([]);
      expect((await meetingOf(r, id)).state).toBe("closed");
      expect(others(await counts(r))).toEqual(others(notes));
    });
  it("asks a silent owner of an action and closes it on the chair's yes",
    async () => {
      const { r, play } = await heldMeeting();
      const notes = await counts(r);
      play.withhold = false;
      const h = await until(r, "meeting-decisions", 1);
      play.withhold = true;
      await walk(r);
      const held = await open(r, "meeting-action");
      expect(held.length).toBeGreaterThan(0);
      for (const t of held) {
        expect(marketingTalkWakeAt(t)).toBeDefined();
      }
      play.withhold = false;
      await until(r, "meeting-action", h + 1);
      expect(await open(r, "meeting-action")).toEqual([]);
      expect(others(await counts(r))).toEqual(others(notes));
    });
});

describe("a meeting's held talk has a row that opens it", () => {
  const one = (r: Rig, channel: string, id: string) => async () =>
    (await talksOf(r, channel)).find((t) => t.id === id)!;
  it("meeting-decisions", async () => {
    const { r } = await heldMeeting();
    // held after the askings at 0, 10 and 60 minutes
    for (const h of [1, 2]) await pass(r, h);
    for (const t of await open(r, "meeting-decisions")) {
      await rowOpens(r.ports.store, one(r, "meeting-decisions", t.id),
        "2026-12-20T09:00:00.000Z");
    }
  });
  it("meeting-action", async () => {
    const { r, play } = await heldMeeting();
      const notes = await counts(r);
    play.withhold = false;
    const h = await until(r, "meeting-decisions", 1);
    play.withhold = true;
    await walk(r);
    for (const n of [1, 2, 3]) await pass(r, h + n);
    const held = await open(r, "meeting-action");
    expect(held.length).toBeGreaterThan(0);
    for (const t of held) {
      await rowOpens(r.ports.store, one(r, "meeting-action", t.id),
        "2026-12-20T09:00:00.000Z");
    }
  });
});
