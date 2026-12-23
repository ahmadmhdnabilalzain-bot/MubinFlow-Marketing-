// A client's booking page in the live host: the bookings are kept in the
// database, two servers cannot take one time, and each change is mailed.
// With no calendar of theirs connected, our own list is their book.
import {
  createBooking, message, storedBookings, when, type Booking,
  type CalendarPort, type Result,
} from "@payroll/marketing-site-booking";
import type { ProdHost } from "./build";
import { toClient, toVisitor } from "./commerce-outbox";
import { hoursOf, type Saved } from "./commerce-settings";

/** No calendar outside: the event is our own booking, so writing and
 * removing it again changes nothing. */
export const ownBook: CalendarPort = {
  busy: async () => [],
  create: async (e) => ({ ok: true, id: `${e.ref}@${e.start}` }),
  remove: async () => ({ ok: true }),
};

/** The app's address for links in mail: its origin and base path. */
export function originOf(h: ProdHost,
  env: Record<string, string | undefined> = process.env): string {
  const set = h.config.app?.origin ?? env.APP_ORIGIN?.trim();
  if (!set) return "";
  const base = (env.MARKETING_BASE_PATH ?? "/marketing").trim()
    .replace(/^\/+|\/+$/g, "");
  return `${new URL(set).origin}${base ? `/${base}` : ""}`;
}

export function bookingOf(h: ProdHost, client: string, s: Saved) {
  const b = s.booking!;
  return createBooking({ calendar: ownBook,
    store: storedBookings(h.ports.store, client), hours: hoursOf(s),
    durationMin: b.durationMin, stepMin: b.durationMin,
    bufferMin: b.bufferMin, now: () => h.time.ms(),
    baseUrl: `${originOf(h)}/site/${client}` });
}

/** The visitor's mail and the client's line about it. */
export async function tellBooking(h: ProdHost, client: string,
  kind: "confirmed" | "changed" | "cancelled", b: Booking,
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
  await toClient(h, { id: `${id}-client`, client,
    subject: `Booking ${kind}: ${when(b, "en")}`,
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
