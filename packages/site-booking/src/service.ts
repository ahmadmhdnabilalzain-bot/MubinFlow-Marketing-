import { randomBytes } from "node:crypto";
import type {
  Booking, CalendarPort, Hold, Hours, Lang, Links, Message, Span,
} from "./types";
import { message } from "./confirm";
import { isOpen } from "./hours";
import { freeSlots, overlaps, padded } from "./slots";
import { MIN_MS } from "./uaetime";

export interface Options {
  calendar: CalendarPort;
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
  const store = new Map<string, Booking>();
  let chain: Promise<unknown> = Promise.resolve();
  let n = 0;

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
  const byToken = (t: string) =>
    [...store.values()].find((b) => b.token === t);

  const ours = (skip?: string): Span[] => [...store.values()]
    .filter((b) => live(b) && b.id !== skip);

  async function busyAround(s: Span, skip?: string): Promise<Span[]> {
    const pad = rules.bufferMin * MIN_MS;
    const theirs = [...await o.calendar.busy(s.start - pad, s.end + pad)];
    const mine = ours(skip);
    // a booking being moved does not stand in its own way
    const own = skip ? store.get(skip) : undefined;
    if (own?.calendarId) {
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

  const write = async (b: Booking) => {
    try {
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
    return freeSlots(from, to, [...busy, ...ours()], now(), rules);
  };

  const book = (i: Input) => serial(async (): Promise<Result> => {
    if (!i.name.trim() || !i.contact.trim()) {
      return { ok: false, code: "bad-input" };
    }
    const s = { start: i.start, end: i.start + duration * MIN_MS };
    const no = await check(s);
    if (no) return no;
    const b: Booking = {
      id: `bk-${++n}`, token: mint(), ...s, name: i.name.trim(),
      contact: i.contact.trim(), lang: i.lang ?? "en", status: "held",
    };
    store.set(b.id, b); // the slot is ours from here, written or not
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    b.status = "confirmed"; b.calendarId = w.id;
    return { ok: true, booking: b, links: links(b),
      message: message("confirmed", b, links(b)) };
  });

  const change = (token: string, start: number) => serial(
    async (): Promise<Result> => {
      const b = byToken(token);
      if (!b) return { ok: false, code: "unknown" };
      if (b.status === "cancelled") return { ok: false, code: "cancelled" };
      const s = { start, end: start + duration * MIN_MS };
      const no = await check(s, b.id);
      if (no) return no;
      const next: Booking = { ...b, ...s };
      const w = await write(next);
      if (!w.ok) return held(b, "change", w.reason); // old time stays
      if (b.calendarId) await remove(b.calendarId);
      Object.assign(b, s, { status: "confirmed", calendarId: w.id });
      return { ok: true, booking: b, links: links(b),
        message: message("changed", b, links(b)) };
    });

  const cancel = (token: string) => serial(async (): Promise<Result> => {
    const b = byToken(token);
    if (!b) return { ok: false, code: "unknown" };
    if (b.status === "cancelled") return { ok: false, code: "cancelled" };
    if (b.calendarId) {
      const r = await remove(b.calendarId);
      if (!r.ok) return held(b, "cancel", r.reason ?? "remove failed");
    }
    b.status = "cancelled";
    return { ok: true, booking: b, links: links(b),
      message: message("cancelled", b, null) };
  });

  /** Try the calendar write again for a held booking. */
  const retry = (id: string) => serial(async (): Promise<Result> => {
    const b = store.get(id);
    if (!b || b.status !== "held") return { ok: false, code: "unknown" };
    // the client's calendar may have filled while the booking was held
    let theirs: Span[];
    try { theirs = await o.calendar.busy(b.start, b.end); }
    catch (e) { return held(b, "book", String(e)); }
    if (padded(theirs, rules.bufferMin).some((t) => overlaps(b, t))) {
      return { ok: false, code: "clash" };
    }
    const w = await write(b);
    if (!w.ok) return held(b, "book", w.reason);
    b.status = "confirmed"; b.calendarId = w.id;
    return { ok: true, booking: b, links: links(b),
      message: message("confirmed", b, links(b)) };
  });

  return {
    slots, book, change, cancel, retry,
    lookup: (token: string) => byToken(token),
    all: () => [...store.values()],
  };
}

export type BookingService = ReturnType<typeof createBooking>;
