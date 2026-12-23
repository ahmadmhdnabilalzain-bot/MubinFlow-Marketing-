/** Epoch milliseconds, half-open: start <= t < end. */
export interface Span { start: number; end: number }

export type Lang = "en" | "ar";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

/** One open window of a day, 24-hour "HH:MM", UAE local time. */
export interface Window { from: string; to: string }

/** The client's hours. A day left out is closed. `closed` lists whole
 * dates ("YYYY-MM-DD") the client shuts, for example a public holiday;
 * we hold no holiday list of our own, the dates move each year. */
export interface Hours {
  open: Partial<Record<Weekday, Window[]>>;
  closed: string[];
}

export type CalendarWrite =
  | { ok: true; id: string }
  | { ok: false; reason: string };

export interface CalendarEvent {
  title: string; start: number; end: number; ref: string;
}

/** The client's own calendar. The package never owns one. A connector
 * keeps our `ref` on the event and hands it back from `busy`; `create`
 * asked again for one `ref` and time gives the same event, and `remove`
 * of an event already gone answers ok. */
/** A busy time as the calendar tells it. For an event we made, `ref`
 * is our own booking's id and `id` the calendar's id for it, so a
 * write whose reply was lost is found again. */
export type Busy = Span & { ref?: string; id?: string };

export interface CalendarPort {
  busy(from: number, to: number): Promise<Busy[]>;
  create(event: CalendarEvent): Promise<CalendarWrite>;
  remove(id: string): Promise<{ ok: boolean; reason?: string }>;
}

export type BookingStatus = "confirmed" | "held" | "cancelled";

export interface Booking {
  id: string; token: string; start: number; end: number;
  name: string; contact: string; lang: Lang;
  status: BookingStatus; calendarId?: string;
  /** Events of an earlier time the calendar has not yet let go. */
  stale?: string[];
  confirmedAt?: string;
  confirmKey?: string;
  from?: string;
  madeAt?: number;
  /** Asked to be cancelled while a calendar did not answer. */
  cancelAsked?: boolean;
  /** Something in the client's calendar lies over this booking. */
  overlap?: boolean;
  /** The client saw the overlap and keeps the booking. */
  keepAnyway?: boolean;
  /** Times moved, so each move has its own message. */
  changes?: number;
}

/** A named hold: the booking is kept, not confirmed, and says why. */
export interface Hold {
  name: "calendar-write-failed";
  op: "book" | "change" | "cancel";
  bookingId: string; reason: string;
}

export interface Links { change: string; cancel: string }

export type Kind = "confirmed" | "changed" | "cancelled" | "held";

export interface Message {
  lang: Lang; dir: "ltr" | "rtl"; subject: string; body: string;
}
