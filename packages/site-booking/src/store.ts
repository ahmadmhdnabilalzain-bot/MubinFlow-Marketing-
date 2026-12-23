// Where bookings are kept: the platform's Store in a running host, so
// a restart loses none; the memory one is for tests and recordings.
import type { MarketingStore } from "@payroll/marketing/marketing";
import { overlaps, padded } from "./slots";
import type { Booking, Span } from "./types";

export interface BookingStore {
  all(): Promise<Booking[]>;
  /** Creates or replaces; throws when the booking was not saved. */
  put(b: Booking): Promise<void>;
  /** Takes a time for a booking unless another booking holds any of
   * it: one conditional write, so two servers cannot both have it.
   * Holds that ended before `now` are let go. */
  claim(id: string, s: Span, bufferMin: number, now: number):
    Promise<boolean>;
  /** Writes `b` only if the booking still stands as `seen`: false when
   * another server changed it first. */
  swap(b: Booking, seen: Booking): Promise<boolean>;
  /** Lets go of the time the booking holds from `start`. */
  drop(id: string, start: number): Promise<void>;
  /** Lets go of every time the booking holds, except `s`. */
  keep(id: string, s: Span | null): Promise<void>;
}

type Held = { id: string; start: number; end: number };

function claimed(all: Held[], id: string, s: Span, bufferMin: number,
  now: number): Held[] | null {
  const live = all.filter((h) => h.end > now);
  const theirs = padded(live.filter((h) => h.id !== id), bufferMin);
  if (theirs.some((h) => overlaps(s, h))) return null;
  return [...live.filter((h) => h.id !== id || h.start !== s.start),
    { id, start: s.start, end: s.end }];
}

const kept = (all: Held[], id: string, s: Span | null): Held[] =>
  all.filter((h) => h.id !== id || h.start === s?.start);

const same = (a: Booking, b: Booking) => a.start === b.start
  && a.status === b.status && a.calendarId === b.calendarId
  && !a.cancelAsked === !b.cancelAsked
  && !a.keepAnyway === !b.keepAnyway;

const without = (all: Held[], id: string, start: number): Held[] =>
  all.filter((h) => h.id !== id || h.start !== start);

export function memoryBookings(): BookingStore {
  const m = new Map<string, Booking>();
  let holds: Held[] = [];
  return {
    claim: async (id, s, bufferMin, now) => {
      const next = claimed(holds, id, s, bufferMin, now);
      if (next) holds = next;
      return !!next;
    },
    keep: async (id, s) => { holds = kept(holds, id, s); },
    drop: async (id, start) => { holds = without(holds, id, start); },
    async swap(b, seen) {
      const had = m.get(b.id);
      if (!had || !same(had, seen)) return false;
      m.set(b.id, { ...b });
      return true;
    },
    all: async () => [...m.values()].map((b) => ({ ...b })),
    put: async (b) => { m.set(b.id, { ...b }); },
  };
}

/** One client's bookings in the Store. */
export function storedBookings(store: MarketingStore, client: string):
BookingStore {
  /** Writes the holds only over the version read; asks again if
   * another writer came first. */
  async function write(change: (all: Held[]) => Held[] | null):
  Promise<boolean> {
    for (let tries = 0; tries < 50; tries++) {
      const had = await store.get(client, "booking-holds", "holds");
      if (!had.ok && had.code !== "not-found") {
        throw new Error(`the holds were not read: ${had.code}`);
      }
      const next = change(had.ok ? had.record.holds : []);
      if (!next) return false;
      const record = { client, id: "holds", holds: next };
      const r = had.ok
        ? await store.replace(client, "booking-holds", record, had.version)
        : await store.create(client, "booking-holds", record);
      if (r.ok) return true;
    }
    throw new Error("the holds were not saved");
  }
  return {
    claim: (id, s, bufferMin, now) =>
      write((all) => claimed(all, id, s, bufferMin, now)),
    async keep(id, s) { await write((all) => kept(all, id, s)); },
    async drop(id, start) {
      await write((all) => without(all, id, start));
    },
    async swap(b, seen) {
      const had = await store.get(client, "site-booking", b.id);
      if (!had.ok) return false;
      const { client: _c, ...was } = had.record;
      if (!same(was as Booking, seen)) return false;
      return (await store.replace(client, "site-booking",
        { ...b, client }, had.version)).ok;
    },
    async all() {
      const r = await store.list(client, "site-booking");
      if (!r.ok) throw new Error(`bookings were not read: ${r.code}`);
      return r.records.map(({ record: { client: _c, ...b } }) =>
        b as Booking);
    },
    async put(b) {
      const record = { ...b, client };
      const had = await store.get(client, "site-booking", b.id);
      const r = had.ok
        ? await store.replace(client, "site-booking", record, had.version)
        : await store.create(client, "site-booking", record);
      if (!r.ok) throw new Error(`the booking was not saved: ${r.code}`);
    },
  };
}
