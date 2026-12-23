import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import {
  createBooking, recordedCalendar, storedBookings, UAE_WEEK,
} from "../src";
import { dayStart, MIN_MS } from "../src/uaetime";

const day = dayStart("2026-12-21")!;
const at = day + 11 * 60 * MIN_MS;

describe("bookings in the store", () => {
  it("are still held for a restarted service", async () => {
    const platform = marketingMemoryStore();
    const cal = recordedCalendar();
    const start = () => createBooking({ calendar: cal.port, hours: UAE_WEEK,
      baseUrl: "https://c.example", now: () => day - 86_400_000,
      store: storedBookings(platform, "demo-bakery") });
    const a = await start().book({ start: at, name: "Test One",
      contact: "test@example.invalid" });
    if (!a.ok) throw new Error(a.code);
    const again = start();
    expect(await again.lookup(a.booking.token)).toMatchObject(
      { id: a.booking.id, status: "confirmed" });
    const b = await again.book({ start: at, name: "Test Two",
      contact: "two@example.invalid" });
    expect(b.ok ? "" : b.code).toBe("clash");
    expect((await again.cancel(a.booking.token)).ok).toBe(true);
    expect((await start().all()).map((x) => x.status))
      .toEqual(["cancelled"]);
  });
});
