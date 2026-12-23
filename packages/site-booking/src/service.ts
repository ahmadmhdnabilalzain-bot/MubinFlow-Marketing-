import { randomBytes } from "node:crypto";
import type {
  Booking, CalendarPort, Hold, Hours, Lang, Links, Message, Span,
} from "./types";
import { message } from "./confirm";
import { isOpen } from "./hours";
import { freeSlots, overlaps, padded } from "./slots";
import type { BookingStore } from "./store";
import { MIN_MS } from "./uaetime";

export interface Options {
  calendar: CalendarPort;
  /** Where bookings are kept (`storedBookings` in a running host). */
  store: BookingStore;
  hours: Hours;
  baseUrl: string;
  durationMin?: number;
  stepMin?: number;
  bufferMin?: number;
  leadMin?: number;
  now?: () => number;
  token?: () => string;
  title?: string;
}

export type Refusal =
  | { ok: false; code: "clash" | "outside-hours" | "too-soon"
    | "unknown" | "bad-input" | "cancelled" }
  | { ok: false; code: "hold"; hold: Hold; booking: Booking;
    message: Message };

export type Done = {
  ok: true; booking: Booking; links: Links; message: Message;
};

export type Result = Done | Refusal;

export interface Input {
  start: number; name: string; contact: string; lang?: Lang;
}

const live = (b: Booking) => b.status !== "cancelled";

export function createBooking(o: Options) {
  const duration = o.durationMin ?? 30;
  const rules = {
    hours: o.hours, durationMin: duration, stepMin: o.stepMin ?? 30,
    bufferMin: o.bufferMin ?? 0, leadMin: o.leadMin ?? 60,
  };
  const now = o.now ?? Date.now;
  const mint = o.token ?? (() => randomBytes(16).toString("hex"));
  const store = o.store;
  let chain: Promise<unknown> = Promise.resolve();

  /** One at a time: two requests for one slot cannot both pass. */
  const serial = <T>(f: () => Promise<T>): Promise<T> => {
    const r = chain.then(f);
    chain = r.then(() => undefined, () => undefined);
    return r;
  };
  const links = (b: Booking): Links => ({
    change: `${o.baseUrl}/booking/${b.token}/change`,
    cancel: `${o.baseUrl}/booking/${b.token}/cancel`,
  });
  const byToken = async (t: string) =>
    (await store.all()).find((b) => b.token === t);
  const byId = async (id: string) =>
    (await store.all()).find((b) => b.id === id);

  const take = (id: string, s: Span) =>
    store.claim(id, s, rules.bufferMin, now());

  const ours = async (skip?: string): Promise<Span[]> =>
    (await store.all()).filter((b) => live(b) && b.id !== skip);

  async function busyAround(s: Span, skip?: string): Promise<Span[]> {
    const pad = rules.bufferMin * MIN_MS;
    const theirs = (await o.calendar.busy(s.start - pad, s.end + pad))
      .filter((t) => skip === undefined || t.ref !== skip);
    const mine = await ours(skip);
    // a booking being moved does not stand in its own way
    const own = skip ? await byId(skip) : undefined;
    const listed = own && theirs.some((t) => t.ref === undefined);
    if (own?.calendarId && listed) {
      const at = theirs.findIndex((t) =>
        t.start === own.start && t.end === own.end);
      if (at >= 0) theirs.splice(at, 1);
    }
    // Our own confirmed events show on the calendar too; harmless twice.
    return [...theirs, ...mine];
  }

  async function check(s: Span, skip?: string): Promise<Refusal | null> {
    if (!Number.isFinite(s.start)) return { ok: false, code: "bad-input" };
    if (s.start < now() + rules.leadMin * MIN_MS) {
      return { ok: false, code: "too-soon" };
    }
    if (!isOpen(s, o.hours)) return { ok: false, code: "outside-hours" };
    const blocked = padded(await busyAround(s, skip), rules.bufferMin);
    return blocked.some((b) => overlaps(s, b))
      ? { ok: false, code: "clash" } : null;
  }

  function held(b: Booking, op: Hold["op"], reason: string): Refusal {
    const hold: Hold = {
      name: "calendar-write-failed", op, bookingId: b.id, reason,
    };
    return {
      ok: false, code: "hold", hold, booking: b,
      message: message("held", b, links(b)),
    };
  }

  /** Our own event for the booking at its time, if the calendar has
   * one: a write whose reply was lost. */
  const found = async (b: Booking) =>
    (await o.calendar.busy(b.start, b.end)).find((t) =>
      t.ref === b.id && t.start === b.start && t.end === b.end)?.id;

  const write = async (b: Booking) => {
    try {
      const had = await found(b);
      if (had !== undefined) return { ok: true as const, id: had };
      return await o.calendar.create({
        title: o.title ?? "Booking", start: b.start, end: b.end, ref: b.id,
      });
    } catch (e) {
      return { ok: false as const, reason: String(e) };
    }
  };

  const remove = async (id: string) => {
    try { return await o.calendar.remove(id); }
    catch (e) { return { ok: false, reason: String(e) }; }
  };

  const slots = async (from: number, to: number) => {
    const busy = await o.calendar.busy(from, to);
    return freeSlots(from, to, [...busy, ...await ours()], now(), rules);
  };

  const book = (i: Input) => serial(async (): Promise<Result> => {
    if (!i.name.trim() || !i.contact.trim()) {
      return { ok: false, code: "bad-input" };
    }
    const s = { start: i.start, end: i.start + duration * MIN_MS };
    const no = await check(s);
    if (no) return no;
    const b: Booking = {
      id: `bk-${randomBytes(8).toString("hex")}`, token: mint(), ...s,
      name: i.name.trim(),
      contact: i.contact.trim(), lang: i.lang ?? "en", status: "held",
    };
    if (!await take(b.id, s)) return { ok: false, code: "clash" };
    // the slot is ours from here, written or not
    try { await store.put(b); } catch (e) {
      await store.keep(b.id, null);
      throw e;
    }
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    b.status = "confirmed"; b.calendarId = w.id;
    await store.put(b);
    return { ok: true, booking: b, links: links(b),
      message: message("confirmed", b, links(b)) };
  });

  const change = (token: string, start: number) => serial(
    async (): Promise<Result> => {
      const b = await byToken(token);
      if (!b) return { ok: false, code: "unknown" };
      if (b.status === "cancelled") return { ok: false, code: "cancelled" };
      const s = { start, end: start + duration * MIN_MS };
      const no = await check(s, b.id);
      if (no) return no;
      const next: Booking = { ...b, ...s };
      if (!await take(b.id, s)) return { ok: false, code: "clash" };
      const w = await write(next);
      if (!w.ok) { // old time stays
        await store.keep(b.id, b);
        return held(b, "change", w.reason);
      }
      if (b.calendarId && b.calendarId !== w.id) await remove(b.calendarId);
      Object.assign(b, s, { status: "confirmed", calendarId: w.id });
      await store.put(b);
      await store.keep(b.id, s);
      return { ok: true, booking: b, links: links(b),
        message: message("changed", b, links(b)) };
    });

  const cancel = (token: string) => serial(async (): Promise<Result> => {
    const b = await byToken(token);
    if (!b) return { ok: false, code: "unknown" };
    if (b.status === "cancelled") return { ok: false, code: "cancelled" };
    let event = b.calendarId;
    try { event ??= await found(b); }
    catch (e) { return held(b, "cancel", String(e)); }
    if (event !== undefined) {
      const r = await remove(event);
      if (!r.ok) return held(b, "cancel", r.reason ?? "remove failed");
    }
    b.status = "cancelled";
    await store.put(b);
    await store.keep(b.id, null);
    return { ok: true, booking: b, links: links(b),
      message: message("cancelled", b, null) };
  });

  /** Try the calendar write again for a held booking. */
  const retry = (id: string) => serial(async (): Promise<Result> => {
    const b = await byId(id);
    if (!b || b.status !== "held") return { ok: false, code: "unknown" };
    // the client's calendar may have filled while the booking was held
    let theirs: Span[];
    try {
      theirs = (await o.calendar.busy(b.start, b.end))
        .filter((t) => t.ref !== b.id);
    }
    catch (e) { return held(b, "book", String(e)); }
    if (padded(theirs, rules.bufferMin).some((t) => overlaps(b, t))) {
      return { ok: false, code: "clash" };
    }
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    b.status = "confirmed"; b.calendarId = w.id;
    await store.put(b);
    return { ok: true, booking: b, links: links(b),
      message: message("confirmed", b, links(b)) };
  });

  return {
    slots, book, change, cancel, retry,
    lookup: (token: string) => byToken(token),
    all: () => store.all(),
  };
}

export type BookingService = ReturnType<typeof createBooking>;
