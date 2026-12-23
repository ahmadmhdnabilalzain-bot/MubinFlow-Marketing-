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

  /** `unread`: a calendar did not answer, so only our own list was
   * looked at and nothing is confirmed on it. */
  async function check(s: Span, skip?: string):
  Promise<Refusal | "unread" | null> {
    if (!Number.isFinite(s.start)) return { ok: false, code: "bad-input" };
    if (s.start < now() + rules.leadMin * MIN_MS) {
      return { ok: false, code: "too-soon" };
    }
    if (!isOpen(s, o.hours)) return { ok: false, code: "outside-hours" };
    let busy: Span[], unread = false;
    try { busy = await busyAround(s, skip); }
    catch { busy = await ours(skip); unread = true; }
    const blocked = padded(busy, rules.bufferMin);
    if (blocked.some((b) => overlaps(s, b))) {
      return { ok: false, code: "clash" };
    }
    return unread ? "unread" : null;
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

  /** Takes the events off; gives the ids that would not go. */
  const clear = async (ids: string[]) => {
    const left: string[] = [];
    for (const id of ids) if (!(await remove(id)).ok) left.push(id);
    return left;
  };

  /** Another server changed the booking first: what this one took and
   * wrote is let go, unless the other one stands on the same. */
  async function lost(id: string, s: Span, event: string) {
    const now = await byId(id);
    if (now?.status === "cancelled" || now?.start !== s.start) {
      await store.drop(id, s.start);
    }
    if (now?.calendarId !== event) await clear([event]);
    return { ok: false as const, code: now?.status === "cancelled"
      ? "cancelled" as const : "clash" as const };
  }

  const slots = async (from: number, to: number) => {
    // a silent calendar offers our own free times; a booking made so
    // is held until the calendar is read
    const busy = await o.calendar.busy(from, to).catch(() => []);
    return freeSlots(from, to, [...busy, ...await ours()], now(), rules);
  };

  const book = (i: Input) => serial(async (): Promise<Result> => {
    if (!i.name.trim() || !i.contact.trim()) {
      return { ok: false, code: "bad-input" };
    }
    const s = { start: i.start, end: i.start + duration * MIN_MS };
    const no = await check(s);
    if (no && no !== "unread") return no;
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
    if (no === "unread") return held(b, "book", "calendar not read");
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    const done: Booking = { ...b, status: "confirmed", calendarId: w.id };
    if (!await store.swap(done, b)) return lost(b.id, s, w.id);
    return { ok: true, booking: done, links: links(done),
      message: message("confirmed", done, links(done)) };
  });

  const change = (token: string, start: number) => serial(
    async (): Promise<Result> => {
      const b = await byToken(token);
      if (!b) return { ok: false, code: "unknown" };
      if (b.status === "cancelled") return { ok: false, code: "cancelled" };
      const s = { start, end: start + duration * MIN_MS };
      const no = await check(s, b.id);
      if (no === "unread") return held(b, "change", "calendar not read");
      if (no) return no;
      const next: Booking = { ...b, ...s };
      if (!await take(b.id, s)) return { ok: false, code: "clash" };
      const w = await write(next);
      if (!w.ok) { // old time stays
        if (s.start !== b.start) await store.drop(b.id, s.start);
        return held(b, "change", w.reason);
      }
      const old = [...b.stale ?? [], ...b.calendarId ? [b.calendarId] : []]
        .filter((id) => id !== w.id);
      const moved: Booking = { ...next, status: "confirmed",
        calendarId: w.id, stale: old, changes: (b.changes ?? 0) + 1 };
      if (!await store.swap(moved, b)) return lost(b.id, s, w.id);
      if (s.start !== b.start) await store.drop(b.id, b.start);
      const left = await clear(old);
      await store.swap({ ...moved, stale: left }, moved);
      return { ok: true, booking: moved, links: links(moved),
        message: message("changed", moved, links(moved)) };
    });

  /** Every event the calendar may hold for the booking. */
  const eventsOf = async (b: Booking) => [...new Set([
    ...(await o.calendar.busy(b.start, b.end))
      .filter((t) => t.ref === b.id && t.id !== undefined)
      .map((t) => t.id!),
    ...b.calendarId ? [b.calendarId] : [], ...b.stale ?? [],
  ])];

  const cancel = (token: string) => serial(async (): Promise<Result> => {
    for (let tries = 0; tries < 3; tries++) {
      const b = await byToken(token);
      if (!b) return { ok: false, code: "unknown" };
      if (b.status === "cancelled") return { ok: false, code: "cancelled" };
      let events: string[];
      try { events = await eventsOf(b); }
      catch (e) { return held(b, "cancel", String(e)); }
      for (const id of events) {
        const r = await remove(id);
        if (!r.ok) return held(b, "cancel", r.reason ?? "remove failed");
      }
      const gone: Booking = { ...b, status: "cancelled", stale: [] };
      if (!await store.swap(gone, b)) continue;
      await store.keep(b.id, null);
      return { ok: true, booking: gone, links: links(gone),
        message: message("cancelled", gone, null) };
    }
    return { ok: false, code: "clash" };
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
    if (!b.keepAnyway
      && padded(theirs, rules.bufferMin).some((t) => overlaps(b, t))) {
      return { ok: false, code: "clash" };
    }
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    const done: Booking = { ...b, status: "confirmed", calendarId: w.id };
    if (!await store.swap(done, b)) return lost(b.id, b, w.id);
    return { ok: true, booking: done, links: links(done),
      message: message("confirmed", done, links(done)) };
  });

  return {
    slots, book, change, cancel, retry,
    lookup: (token: string) => byToken(token),
    all: () => store.all(),
  };
}

export type BookingService = ReturnType<typeof createBooking>;
