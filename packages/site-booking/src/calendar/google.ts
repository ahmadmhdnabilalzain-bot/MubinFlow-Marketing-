// The client's Google Calendar (Calendar API v3, events list, insert
// and delete; pages read 2026-12-23). Their primary calendar only. Our
// booking's id is kept as a private extended property, so an event we
// made is found again and never made twice.
import type { Busy, CalendarEvent, CalendarPort } from "../types";
import { dayStart } from "../uaetime";
import { jsonOf, type CalHttp } from "./http";

const EVENTS = "https://www.googleapis.com/calendar/v3/calendars/primary"
  + "/events";
export const GOOGLE_REF = "mubinflowRef";

type When = { dateTime?: string; date?: string };
type Item = { id: string; status?: string; transparency?: string;
  start?: When; end?: When;
  attendees?: { self?: boolean; responseStatus?: string }[];
  extendedProperties?: { private?: Record<string, string> } };

/** An all-day event is busy for those whole days, in UAE time. */
const at = (w?: When) => w?.dateTime ? Date.parse(w.dateTime)
  : w?.date ? dayStart(w.date) ?? Number.NaN : Number.NaN;

const taken = (i: Item) => i.status !== "cancelled"
  && i.transparency !== "transparent"
  && !i.attendees?.some((a) => a.self && a.responseStatus === "declined");

function busyOf(i: Item): Busy | null {
  const start = at(i.start), end = at(i.end);
  if (!taken(i) || !(end > start)) return null;
  const ref = i.extendedProperties?.private?.[GOOGLE_REF];
  return { start, end, ...(ref ? { ref, id: i.id } : {}) };
}

export function googleCalendar(http: CalHttp,
  token: () => Promise<string>): CalendarPort {
  const auth = async () => ({ authorization: `Bearer ${await token()}` });

  async function busy(from: number, to: number): Promise<Busy[]> {
    const out: Busy[] = [];
    let page = "";
    do {
      const q = new URLSearchParams({ singleEvents: "true",
        maxResults: "2500", timeMin: new Date(from).toISOString(),
        timeMax: new Date(to).toISOString(),
        ...(page ? { pageToken: page } : {}) });
      const j = jsonOf(await http({ method: "GET", url: `${EVENTS}?${q}`,
        headers: await auth() }));
      for (const i of (j.items ?? []) as Item[]) {
        const b = busyOf(i);
        if (b) out.push(b);
      }
      page = String(j.nextPageToken ?? "");
    } while (page);
    return out;
  }

  const body = (e: CalendarEvent) => JSON.stringify({ summary: e.title,
    start: { dateTime: new Date(e.start).toISOString() },
    end: { dateTime: new Date(e.end).toISOString() },
    extendedProperties: { private: { [GOOGLE_REF]: e.ref } } });

  return {
    busy,
    async create(e) {
      const had = (await busy(e.start, e.end)).find((b) => b.ref === e.ref
        && b.start === e.start && b.end === e.end);
      if (had?.id) return { ok: true, id: had.id };
      const j = jsonOf(await http({ method: "POST", url: EVENTS,
        headers: { ...await auth(), "content-type": "application/json" },
        body: body(e) }));
      return { ok: true, id: String(j.id) };
    },
    async remove(id) {
      const r = await http({ method: "DELETE", headers: await auth(),
        url: `${EVENTS}/${encodeURIComponent(id)}` });
      const gone = r.status === 404 || r.status === 410;
      return r.status < 300 || gone ? { ok: true }
        : { ok: false, reason: `the calendar answered ${r.status}` };
    },
  };
}
