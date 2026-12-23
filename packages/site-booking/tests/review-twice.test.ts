// A booking is never made twice: not by a lost reply from the
// calendar, and not by two servers on one store.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  createBooking, recordedCalendar, storedBookings, type BookingStore,
} from "../src";

const HOUR = 3_600_000;
const NOW = Date.parse("2026-12-12T05:00:00+04:00"); // Saturday
const AT = Date.parse("2026-12-14T10:00:00+04:00"); // Monday
const hours = { closed: [], open: { 1: [{ from: "09:00", to: "18:00" }] } };
const who = { name: "A", contact: "a@b.ae" };
const service = (port: ReturnType<typeof recordedCalendar>["port"],
  store: BookingStore) => createBooking({ calendar: port, store, hours,
  now: () => NOW, baseUrl: "https://demo.example" });
const client = "client-demo";

describe("review-booking: a lost reply from the calendar", () => {
  it("is confirmed on retry by its own event, made once", async () => {
    const cal = recordedCalendar();
    const store = storedBookings(marketingMemoryStore(), client);
    const s = service(cal.port, store);
    cal.loseReplies(1);
    const first = await s.book({ start: AT, ...who });
    expect(first).toMatchObject({ ok: false, code: "hold" });
    const id = first.ok || first.code !== "hold" ? "" : first.booking.id;
    expect(await s.retry(id)).toMatchObject({ ok: true });
    expect(cal.events.size).toBe(1);
    expect((await store.all())[0]).toMatchObject({ status: "confirmed",
      calendarId: "ev-1" });
  });
  it("lets a change be asked again, and takes its event", async () => {
    const cal = recordedCalendar();
    const s = service(cal.port,
      storedBookings(marketingMemoryStore(), client));
    const b = await s.book({ start: AT, ...who });
    const token = b.ok ? b.booking.token : "";
    cal.loseReplies(1);
    expect(await s.change(token, AT + 2 * HOUR)).toMatchObject({ ok: false });
    expect(await s.change(token, AT + 2 * HOUR)).toMatchObject({ ok: true });
    expect([...cal.events.values()].map((e) => e.start))
      .toEqual([AT + 2 * HOUR]);
  });
  it("is removed from the calendar when cancelled while held", async () => {
    const cal = recordedCalendar();
    const s = service(cal.port,
      storedBookings(marketingMemoryStore(), client));
    cal.loseReplies(1);
    const r = await s.book({ start: AT, ...who });
    const token = r.ok || r.code !== "hold" ? "" : r.booking.token;
    expect(await s.cancel(token)).toMatchObject({ ok: true });
    expect(cal.events.size).toBe(0);
  });
});

describe("review-booking: two servers on one store", () => {
  it("give one time to one of them", async () => {
    const data = marketingMemoryStore();
    const cal = recordedCalendar();
    const one = service(cal.port, storedBookings(data, client));
    const two = service(cal.port, storedBookings(data, client));
    const both = await Promise.all([one.book({ start: AT, ...who }),
      two.book({ start: AT, name: "B", contact: "b@b.ae" })]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(both.find((r) => !r.ok)).toMatchObject({ code: "clash" });
    expect(cal.events.size).toBe(1);
  });
  it("free the time again when it is cancelled", async () => {
    const data = marketingMemoryStore();
    const cal = recordedCalendar();
    const one = service(cal.port, storedBookings(data, client));
    const b = await one.book({ start: AT, ...who });
    await one.cancel(b.ok ? b.booking.token : "");
    const two = service(cal.port, storedBookings(data, client));
    expect(await two.book({ start: AT, ...who })).toMatchObject({ ok: true });
  });
});
