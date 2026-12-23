import type {
  CalendarEvent, CalendarPort, CalendarWrite, Span,
} from "./types";

export interface Call {
  op: "busy" | "create" | "remove"; detail: string;
}

/** The recorded calendar door: an in-memory calendar that keeps every
 * call it receives and can be told to fail a write. It stands in for
 * the client's own calendar until a real one is connected (4uo). */
export function recordedCalendar(seed: Span[] = []) {
  const events = new Map<string, CalendarEvent>();
  const calls: Call[] = [];
  let failNext = 0;
  let loseNext = 0;
  let n = 0;
  const port: CalendarPort = {
    async busy(from, to) {
      calls.push({ op: "busy", detail: `${from}..${to}` });
      const own = [...events].map(([id, e]) =>
        ({ start: e.start, end: e.end, ref: e.ref, id }));
      return [...seed.map((s) => ({ ...s })), ...own]
        .filter((s) => s.start < to && from < s.end);
    },
    async create(e): Promise<CalendarWrite> {
      calls.push({ op: "create", detail: e.ref });
      if (failNext > 0) {
        failNext--; return { ok: false, reason: "calendar unreachable" };
      }
      const twin = [...events].find(([, x]) => x.ref === e.ref
        && x.start === e.start && x.end === e.end)?.[0];
      const id = twin ?? `ev-${++n}`;
      events.set(id, e);
      // the event is made, and the caller never hears so
      if (loseNext > 0) {
        loseNext--; return { ok: false, reason: "no reply" };
      }
      return { ok: true, id };
    },
    async remove(id) {
      calls.push({ op: "remove", detail: id });
      events.delete(id);
      return { ok: true };
    },
  };
  return {
    port, calls, events,
    failWrites: (count: number) => { failNext = count; },
    loseReplies: (count: number) => { loseNext = count; },
  };
}
