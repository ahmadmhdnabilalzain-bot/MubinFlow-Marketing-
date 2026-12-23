import { describe, expect, it } from "vitest";
import {
  createBooking, memoryBookings, recordedCalendar, UAE_WEEK,
} from "../src";
import { dayStart, MIN_MS } from "../src/uaetime";

const day = dayStart("2026-12-21")!;
const at = (h: number, m = 0) => day + (h * 60 + m) * MIN_MS;
function make() {
  const cal = recordedCalendar();
  const svc = createBooking({ store: memoryBookings(),
    calendar: cal.port, hours: UAE_WEEK,
    baseUrl: "https://c.example", durationMin: 60, bufferMin: 15,
    now: () => day - 86_400_000 });
  return { cal, svc };
}

describe("moving and retrying a booking", () => {
  it("lets a booking move half an hour within its own time", async () => {
    const { cal, svc } = make();
    const b = await svc.book({ start: at(10), name: "M", contact: "m@x.test" });
    if (!b.ok) throw new Error(b.code);
    const moved = await svc.change(b.booking.token, at(10, 30));
    expect(moved.ok).toBe(true);
    expect(cal.events.size).toBe(1);
  });
  it("does not confirm a held time the calendar has since filled",
    async () => {
      const { cal, svc } = make();
      cal.failWrites(1);
      const held = await svc.book({ start: at(10), name: "M",
        contact: "m@x.test" });
      if (held.ok || held.code !== "hold") throw new Error("not held");
      await cal.port.create({ title: "walk-in", start: at(10), end: at(11),
        ref: "desk" });
      const again = await svc.retry(held.booking.id);
      expect(again).toMatchObject({ ok: false, code: "clash" });
      expect(cal.events.size).toBe(1);
    });
});
