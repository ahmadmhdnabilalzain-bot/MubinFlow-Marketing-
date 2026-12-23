// Our own booking id on the client's calendar keeps writes and cancels
// safe to repeat, and a move by two servers leaves the time taken.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  createBooking, recordedCalendar, storedBookings, UAE_WEEK,
  type CalendarPort,
} from "../src";
import { at, NOW, rig, who } from "./kit";

const tokenOf = (r: unknown) =>
  (r as { booking: { token: string } }).booking.token;

describe("a repeated write or cancel", () => {
  it("makes one event for one booking at one time", async () => {
    const cal = recordedCalendar();
    const e = { title: "B", start: 1, end: 2, ref: "bk-1" };
    const a = await cal.port.create(e), b = await cal.port.create(e);
    expect(a).toEqual(b);
    expect(cal.events.size).toBe(1);
  });

  it("cancels though the calendar's reply was lost", async () => {
    const cal = recordedCalendar();
    let lost = 1;
    const port: CalendarPort = { ...cal.port, remove: async (id) => {
      const r = await cal.port.remove(id);
      return lost-- > 0 ? { ok: false, reason: "no reply" } : r;
    } };
    const { svc } = rig({ calendar: port });
    const b = await svc.book({ start: at("2026-12-21", 10), ...who });
    await svc.cancel(tokenOf(b));
    const again = await svc.cancel(tokenOf(b));
    expect(again).toMatchObject({ ok: true });
    expect(cal.events.size).toBe(0);
  });

  it("leaves no entry at the old time of a moved booking", async () => {
    const cal = recordedCalendar();
    let down = true;
    const port: CalendarPort = { ...cal.port, remove: async (id) =>
      down ? { ok: false, reason: "down" } : cal.port.remove(id) };
    const { svc } = rig({ calendar: port });
    const b = await svc.book({ start: at("2026-12-21", 10), ...who });
    await svc.change(tokenOf(b), at("2026-12-21", 11));
    down = false;
    await svc.cancel(tokenOf(b));
    expect(cal.events.size).toBe(0);
  });
});

describe("two servers moving one booking", () => {
  it("keeps the time it ends on taken", async () => {
    for (let i = 0; i < 20; i++) {
      const data = marketingMemoryStore(), cal = recordedCalendar();
      const make = () => createBooking({ calendar: cal.port, now: () => NOW,
        store: storedBookings(data, "client-demo"), hours: UAE_WEEK,
        baseUrl: "https://demo.example" });
      const one = make(), two = make();
      const b = await one.book({ start: at("2026-12-21", 10), ...who });
      await Promise.all([one.change(tokenOf(b), at("2026-12-21", 11)),
        two.change(tokenOf(b), at("2026-12-21", 14))]);
      const now = (await one.all())[0]!;
      const taken = await two.book({ start: now.start, ...who });
      expect(taken).toMatchObject({ ok: false, code: "clash" });
      expect([...cal.events.values()].map((e) => e.start))
        .toEqual([now.start]);
    }
  });
});
