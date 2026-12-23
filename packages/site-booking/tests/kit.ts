import {
  createBooking, memoryBookings, recordedCalendar, UAE_WEEK,
} from "../src";
import { dayStart, MIN_MS } from "../src/uaetime";

/** Monday 21 December 2026, 09:00 UAE time. */
export const MON = (dayStart("2026-12-21") ?? 0) + 9 * 60 * MIN_MS;
export const at = (date: string, hh: number, mm = 0) =>
  (dayStart(date) ?? 0) + (hh * 60 + mm) * MIN_MS;
/** Sunday 20 December 2026, 08:00 UAE time. */
export const NOW = at("2026-12-20", 8);

export function rig(over: Record<string, unknown> = {}) {
  const cal = recordedCalendar();
  let k = 0;
  const svc = createBooking({ store: memoryBookings(),
    calendar: cal.port, hours: UAE_WEEK, baseUrl: "https://shop.example",
    now: () => NOW, token: () => `tok${++k}`, ...over,
  });
  return { cal, svc };
}

export const who = { name: "Mariam", contact: "mariam@example.test" };
