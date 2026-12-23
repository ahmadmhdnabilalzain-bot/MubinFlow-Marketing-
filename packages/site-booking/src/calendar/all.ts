// Every calendar the client linked, as one. A time busy in any of them
// is busy; a booking is written to each; a silent one is never taken
// for an empty one. An event's id names the event in each calendar.
import type { Busy, CalendarPort } from "../types";

export type Provider = "google" | "outlook";
export type Linked = Partial<Record<Provider, CalendarPort>>;

type Ids = Partial<Record<Provider, string>>;

const join = (ids: Ids) => JSON.stringify(ids);

/** The ids inside a joined id; none for an id we did not join. */
export function calendarsIn(id: string): Ids {
  try {
    const j = JSON.parse(id) as Ids;
    return typeof j === "object" && j ? j : {};
  } catch { return {}; }
}

export function allCalendars(linked: Linked): CalendarPort {
  const each = Object.entries(linked) as [Provider, CalendarPort][];
  return {
    async busy(from, to) {
      const read = await Promise.all(each.map(async ([p, c]) =>
        ({ p, spans: await c.busy(from, to) })));
      const out: Busy[] = [];
      const ours = new Map<string, { b: Busy; ids: Ids }>();
      for (const { p, spans } of read) {
        for (const s of spans) {
          if (!s.ref || !s.id) { out.push(s); continue; }
          const k = `${s.ref} ${s.start} ${s.end}`;
          const had = ours.get(k) ?? { b: s, ids: {} };
          had.ids[p] = s.id;
          ours.set(k, had);
        }
      }
      // an event missing from one calendar has no id: it is written
      for (const { b, ids } of ours.values()) {
        const { id: _id, ...span } = b;
        out.push(Object.keys(ids).length === each.length
          ? { ...span, id: join(ids) } : span);
      }
      return out;
    },
    async create(e) {
      const ids: Ids = {};
      for (const [p, c] of each) {
        const w = await c.create(e);
        if (!w.ok) return w;
        ids[p] = w.id;
      }
      return { ok: true, id: join(ids) };
    },
    async remove(id) {
      const ids = calendarsIn(id);
      for (const [p, c] of each) {
        const one = ids[p];
        if (one === undefined) continue;
        const r = await c.remove(one);
        if (!r.ok) return r;
      }
      return { ok: true };
    },
  };
}
