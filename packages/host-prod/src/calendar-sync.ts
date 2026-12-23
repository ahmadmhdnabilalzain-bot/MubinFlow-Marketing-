// What a silent calendar left undone, finished by the timed sweep: a
// held booking is checked and written, an asked-for cancellation is
// made, and a calendar linked later receives the bookings to come.
import {
  calendarsIn, storedBookings, when, type Booking,
} from "@payroll/marketing-site-booking";
import { clientLine } from "../../../org/client-arabic/lines";
import type { ProdHost } from "./build";
import { clientCalendar, linkedProviders } from "./calendar-link";
import { bookingOf, linksOf, tellBooking } from "./commerce-booking";
import { toClient } from "./commerce-outbox";
import type { Saved } from "./commerce-settings";
import { idFrom, logError } from "./error-log";

type Service = ReturnType<typeof bookingOf>;

/** Cancels now, or notes the wish for the sweep: the visitor or client
 * asked, and a silent calendar does not change that. */
export async function cancelOrAsk(h: ProdHost, client: string,
  svc: Service, token: string) {
  const r = await svc.cancel(token);
  if (r.ok) {
    await tellBooking(h, client, "cancelled", r.booking, null);
    return "cancelled" as const;
  }
  if (r.code !== "hold") return r.code;
  await storedBookings(h.ports.store, client)
    .swap({ ...r.booking, cancelAsked: true }, r.booking);
  return "asked" as const;
}

async function overlap(h: ProdHost, client: string, b: Booking) {
  if (b.overlap) return;
  if (!await storedBookings(h.ports.store, client)
    .swap({ ...b, overlap: true }, b)) return;
  await toClient(h, { id: `booking-${client}-${b.id}-overlap-${b.start}`,
    client, subject: clientLine("commerce-owner.overlapSubject").en,
    en: `${b.name}, ${b.contact}\n${when(b, "en")}\n${
      clientLine("commerce-owner.overlap").en}` });
}

async function finishHeld(h: ProdHost, client: string, svc: Service,
  b: Booking) {
  const r = await svc.retry(b.id);
  if (r.ok) {
    // one who has not yet confirmed already holds the link to do so
    if (r.booking.confirmedAt) {
      await tellBooking(h, client, "confirmed", r.booking,
        linksOf(h, client, r.booking));
    }
  } else if (r.code === "clash") await overlap(h, client, b);
}

/** Writes a confirmed booking into calendars that do not have it. */
async function fill(h: ProdHost, client: string, b: Booking,
  title: string) {
  const has = calendarsIn(b.calendarId ?? "");
  const wants = await linkedProviders(h, client);
  if (wants.every((p) => has[p])) return;
  const calendar = await clientCalendar(h, client);
  const w = await calendar?.create(
    { title, start: b.start, end: b.end, ref: b.id });
  if (!w?.ok) return;
  await storedBookings(h.ports.store, client)
    .swap({ ...b, calendarId: w.id }, b);
}

export async function calendarSweep(h: ProdHost, client: string,
  s: Saved) {
  const svc = bookingOf(h, client, s);
  for (const b of await svc.all()) {
    if (b.status === "cancelled") continue;
    try {
      if (b.cancelAsked) await cancelOrAsk(h, client, svc, b.token);
      else if (b.start <= h.time.ms()) continue;
      else if (b.status === "held") await finishHeld(h, client, svc, b);
      else await fill(h, client, b, s.booking!.service.en);
    } catch (e) {
      // the calendar is asked again at the next sweep
      logError(e, { correlationId: idFrom("calendar", client),
        step: "calendar",
        owner: client, ts: h.time.iso() });
    }
  }
}
