// A client's booking page in the live host: the bookings are kept in the
// database, two servers cannot take one time, and each change is mailed.
// Their linked calendars receive each booking and close busy times;
// with none linked, our own list is their book.
import {
  createBooking, message, storedBookings, when, type Booking,
  type CalendarPort, type Result,
} from "@payroll/marketing-site-booking";
import { clientLine } from "../../../org/client-arabic/lines";
import type { ProdHost } from "./build";
import { clientCalendar } from "./calendar-link";
import { originOf } from "./commerce-origin";
import { toClient, toVisitor } from "./commerce-outbox";
import { hoursOf, type Saved } from "./commerce-settings";

/** No calendar outside: the event is our own booking, so writing and
 * removing it again changes nothing. */
export const ownBook: CalendarPort = {
  busy: async () => [],
  create: async (e) => ({ ok: true, id: `${e.ref}@${e.start}` }),
  remove: async () => ({ ok: true }),
};

export { originOf };

/** The client's linked calendars, looked up at each call, or our book. */
function calendarOf(h: ProdHost, client: string): CalendarPort {
  const now = async () => await clientCalendar(h, client) ?? ownBook;
  return {
    busy: async (from, to) => (await now()).busy(from, to),
    create: async (e) => (await now()).create(e),
    remove: async (id) => (await now()).remove(id),
  };
}

export const linksOf = (h: ProdHost, client: string, b: Booking) => {
  const at = `${originOf(h)}/site/${client}/booking/${b.token}`;
  return { change: `${at}/change`, cancel: `${at}/cancel` };
};

export function bookingOf(h: ProdHost, client: string, s: Saved) {
  const b = s.booking!;
  return createBooking({ calendar: calendarOf(h, client),
    store: storedBookings(h.ports.store, client), hours: hoursOf(s),
    durationMin: b.durationMin, stepMin: b.durationMin,
    bufferMin: b.bufferMin, now: () => h.time.ms(),
    title: s.booking!.service.en,
    baseUrl: `${originOf(h)}/site/${client}` });
}

/** The visitor's mail and the client's line about it. */
export async function tellBooking(h: ProdHost, client: string,
  kind: "confirmed" | "changed" | "cancelled" | "held", b: Booking,
  links: { change: string; cancel: string } | null, confirm?: string) {
  // a booking not yet confirmed is held, and says how to confirm it
  const as = confirm ? "held" : kind;
  const en = message(as, { ...b, lang: "en" }, links);
  const ar = b.lang === "ar" ? message(as, b, links) : undefined;
  const ask = confirm ? `\n\nConfirm within 24 hours: ${confirm}` : "";
  const id = `booking-${client}-${b.id}-${kind}-${b.changes ?? 0}`;
  await toVisitor(h, { id, client, to: b.contact, subject:
    ar?.subject ?? en.subject, en: en.body + ask,
    ...(ar?.lang === "ar" ? { ar: ar.body + ask } : {}) });
  const call = b.contact.includes("@") ? ""
    : "\nCall them: they left no email, so no message reaches them.";
  const news = kind === "held"
    ? clientLine("commerce-owner.heldSubject").en : `Booking ${kind}`;
  await toClient(h, { id: `${id}-client`, client,
    subject: `${news}: ${when(b, "en")}`,
    en: `${b.name}, ${b.contact}\n${when(b, "en")}${call}` });
}

export async function said(h: ProdHost, client: string, r: Result,
  kind: "confirmed" | "changed" | "cancelled") {
  if (r.ok) {
    await tellBooking(h, client, kind, r.booking,
      kind === "cancelled" ? null : r.links);
  }
  return r;
}
