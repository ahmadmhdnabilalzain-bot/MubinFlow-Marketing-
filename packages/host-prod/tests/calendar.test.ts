// A booking made on the client's page reaches their Google and Outlook
// calendars, and their busy times close the slot. Real database, the
// host's own doors and sweep, local stand-ins for the two services.
import { describe, expect, it } from "vitest";
import {
  calendarComplete, calendarSignIn, calendarUnlink, calendarView,
  cancelBooking, confirmByOwner,
} from "../src";
import { calendarWorld, SESSION } from "./calendar-kit";
import { CLIENT, HOUR, MONDAY } from "./commerce-kit";

const NINE = MONDAY, TEN = MONDAY + HOUR, ELEVEN = MONDAY + 2 * HOUR;
const both = async () => {
  const w = await calendarWorld();
  expect(await w.link("google")).toBe(true);
  expect(await w.link("outlook")).toBe(true);
  return w;
};
const counts = (w: { cals: { events: { google: unknown[];
  outlook: unknown[] } } }) =>
  [w.cals.events.google.length, w.cals.events.outlook.length];

describe("linking", () => {
  it("keeps the lasting token sealed and out of every record",
    async () => {
      const w = await both();
      expect((await calendarView(w.host(), CLIENT))
        .map((v) => v.linked)).toEqual([true, true]);
      const dump = JSON.stringify((await w.host().db.query(
        "select * from host_kv")).rows) + JSON.stringify((await w.host()
        .db.query("select * from host_secrets")).rows);
      expect(dump).not.toMatch(/refresh-\d|access-\d|google-code/);
    });

  it("refuses a return that another session or client began",
    async () => {
      const w = await calendarWorld();
      const to = await calendarSignIn(w.host(), CLIENT, "google", SESSION);
      const state = new URL(to!).searchParams.get("state")!;
      expect(to).not.toContain(SESSION);
      const code = "google-code";
      expect(await calendarComplete(w.host(), CLIENT, "google", "other",
        { state, code })).toBe(false);
      expect(await calendarComplete(w.host(), "someone-else", "google",
        SESSION, { state, code })).toBe(false);
      expect(await calendarComplete(w.host(), CLIENT, "outlook", SESSION,
        { state, code })).toBe(false);
    });
});

describe("a booking and the client's calendars", () => {
  it("closes the slots busy in either, and lands in both", async () => {
    const w = await both();
    w.cals.theirs("google", NINE, TEN);
    w.cals.theirs("outlook", TEN, ELEVEN);
    w.cals.theirs("outlook", ELEVEN, ELEVEN + HOUR, true);
    const free = await w.slots();
    expect(free).not.toContain(NINE);
    expect(free).not.toContain(TEN);
    expect(free).toContain(ELEVEN);
    expect((await w.book(TEN)).status).toBe(409);
    expect((await w.book(ELEVEN)).status).toBe(200);
    expect(counts(w)).toEqual([2, 3]);
    expect((await w.bookings())[0]!.status).toBe("confirmed");
  });

  it("gives one time to one of two people at once", async () => {
    const w = await both();
    const got = await Promise.all([w.book(NINE),
      w.book(NINE, { name: "Second Person", contact: "s@example.ae" })]);
    expect(got.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(got.find((r) => r.status === 409)!.text)
      .toContain("just taken");
    expect(await w.bookings()).toHaveLength(1);
    expect(counts(w)).toEqual([1, 1]);
  });

  it("writes nothing twice over a restart and repeated sweeps",
    async () => {
      const w = await both();
      expect((await w.book(NINE)).status).toBe(200);
      const mails = (await w.mail()).length;
      await w.restart();
      await w.sweep();
      await w.sweep();
      expect(counts(w)).toEqual([1, 1]);
      expect(w.cals.posts).toEqual({ google: 1, outlook: 1 });
      expect((await w.mail()).length).toBe(mails);
    });

  it("moves and cancels the events with the booking", async () => {
    const w = await both();
    await w.book(NINE);
    const { token, id } = (await w.bookings())[0]!;
    await w.restart();
    expect((await w.call(`booking/${token}/change`,
      { start: String(ELEVEN) })).status).toBe(200);
    expect(w.cals.events.google.map((e) => e.start)).toEqual([ELEVEN]);
    expect(w.cals.events.outlook.map((e) => e.start)).toEqual([ELEVEN]);
    expect(await cancelBooking(w.host(), CLIENT, id))
      .toMatchObject({ ok: true, state: "cancelled" });
    expect(counts(w)).toEqual([0, 0]);
  });
});

describe("a calendar that does not answer", () => {
  it("keeps the booking, says it is held, and writes it later",
    async () => {
      const w = await both();
      w.cals.down.outlook = true;
      const r = await w.book(NINE);
      expect(r.status).toBe(200);
      const mine = (await w.mail()).find((m) => m.to === "v@example.ae")!;
      expect(mine.en).toContain("We hold this time");
      expect(mine.en).not.toContain("is confirmed for");
      expect((await w.bookings())[0]!.status).toBe("held");
      const confirm = mine.en.match(/\/confirm\/booking\/\S+/)![0]
        .slice(1);
      expect((await w.call(confirm, { x: "1" })).text)
        .toContain("We will confirm your time shortly");
      await w.restart();
      await w.sweep();
      expect((await w.bookings())[0]!.status).toBe("held");
      w.cals.down.outlook = false;
      await w.sweep();
      await w.sweep();
      expect((await w.bookings())[0]!.status).toBe("confirmed");
      expect(counts(w)).toEqual([1, 1]);
      expect((await w.mail()).filter((m) => m.to === "v@example.ae"
        && m.subject === "Your booking is confirmed")).toHaveLength(1);
    });

  it("tells the client once of an overlap, and keeps it on their word",
    async () => {
      const w = await both();
      w.cals.down.google = true;
      await w.book(NINE);
      w.cals.theirs("google", NINE, TEN);
      w.cals.down.google = false;
      await w.sweep();
      await w.sweep();
      const b = (await w.bookings())[0]!;
      expect(b).toMatchObject({ status: "held", overlap: true });
      expect((await w.mail()).filter((m) => m.subject
        .startsWith("A booking overlaps"))).toHaveLength(1);
      await confirmByOwner(w.host(), CLIENT, "booking", b.id);
      await w.sweep();
      expect((await w.bookings())[0]!.status).toBe("confirmed");
      expect(counts(w)).toEqual([2, 1]);
    });

  it("takes a cancellation and finishes it when it answers", async () => {
    const w = await both();
    await w.book(NINE);
    const { token } = (await w.bookings())[0]!;
    w.cals.down.google = true;
    const r = await w.call(`booking/${token}/cancel`, { x: "1" });
    expect(r.text).toContain("We have your request to cancel");
    expect((await w.bookings())[0]).toMatchObject({ cancelAsked: true });
    await w.restart();
    w.cals.down.google = false;
    await w.sweep();
    await w.sweep();
    expect((await w.bookings())[0]!.status).toBe("cancelled");
    expect(counts(w)).toEqual([0, 0]);
    expect((await w.mail()).filter((m) => m.to === "v@example.ae"
      && m.subject === "Your booking is cancelled")).toHaveLength(1);
  });

  it("does not move a booking it cannot check", async () => {
    const w = await both();
    await w.book(NINE);
    const { token } = (await w.bookings())[0]!;
    w.cals.down.google = true;
    const r = await w.call(`booking/${token}/change`,
      { start: String(ELEVEN) });
    expect(r.status).toBe(503);
    expect(r.text).toContain("has not moved");
    expect((await w.bookings())[0]!.start).toBe(NINE);
  });
});

describe("linked later, unlinked, or signed out", () => {
  it("writes the bookings to come into a calendar linked later",
    async () => {
      const w = await calendarWorld();
      await w.book(NINE);
      expect(counts(w)).toEqual([0, 0]);
      await w.link("google");
      await w.sweep();
      await w.sweep();
      expect(counts(w)).toEqual([1, 0]);
      await w.link("outlook");
      await w.sweep();
      expect(counts(w)).toEqual([1, 1]);
      expect(w.cals.posts).toEqual({ google: 1, outlook: 1 });
    });

  it("tells the client once when a sign-in ends, and books on",
    async () => {
      const w = await both();
      w.cals.revoked.google = true;
      await w.book(NINE);
      await w.sweep();
      await w.sweep();
      expect((await w.mail()).filter((m) => m.subject
        .includes("needs connecting again"))).toHaveLength(1);
      expect((await calendarView(w.host(), CLIENT))[0])
        .toMatchObject({ linked: false, lost: true });
      expect((await w.bookings())[0]!.status).toBe("confirmed");
      expect(counts(w)).toEqual([0, 1]);
    });

  it("forgets the token on disconnect", async () => {
    const w = await both();
    await calendarUnlink(w.host(), CLIENT, "google");
    await calendarUnlink(w.host(), CLIENT, "outlook");
    const kept = await w.host().db.query("select * from host_secrets "
      + "where client = $1", [CLIENT]);
    expect(kept.rows).toHaveLength(0);
    await w.book(NINE);
    expect(counts(w)).toEqual([0, 0]);
  });
});
