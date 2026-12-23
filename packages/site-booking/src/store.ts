// Where bookings are kept: the platform's Store in a running host, so
// a restart loses none; the memory one is for tests and recordings.
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { Booking } from "./types";

export interface BookingStore {
  all(): Promise<Booking[]>;
  /** Creates or replaces; throws when the booking was not saved. */
  put(b: Booking): Promise<void>;
}

export function memoryBookings(): BookingStore {
  const m = new Map<string, Booking>();
  return {
    all: async () => [...m.values()].map((b) => ({ ...b })),
    put: async (b) => { m.set(b.id, { ...b }); },
  };
}

/** One client's bookings in the Store. */
export function storedBookings(store: MarketingStore, client: string):
BookingStore {
  return {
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
