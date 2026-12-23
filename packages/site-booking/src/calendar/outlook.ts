// The client's Outlook calendar (Microsoft Graph v1.0, calendarView,
// create event and delete; pages read 2026-12-23). Their default
// calendar only. Our booking's id is kept as a single-value extended
// property, and `transactionId` stops a retried write making a twin.
import type { Busy, CalendarEvent, CalendarPort } from "../types";
import { jsonOf, type CalHttp } from "./http";

const GRAPH = "https://graph.microsoft.com/v1.0/me";
export const OUTLOOK_REF = "String {6f1c2a34-9d5b-4c1e-8a77-2b0f3e9d5c11}"
  + " Name mubinflowRef";

type When = { dateTime: string; timeZone?: string };
type Item = { id: string; showAs?: string; isCancelled?: boolean;
  start: When; end: When; responseStatus?: { response?: string };
  singleValueExtendedProperties?: { id: string; value: string }[] };

/** Times come back in UTC, written without the zone letter. */
const at = (w: When) => Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(w.dateTime)
  ? w.dateTime : `${w.dateTime}Z`);

function busyOf(i: Item): Busy | null {
  if (i.isCancelled || i.showAs === "free" || i.showAs ===
    "workingElsewhere" || i.responseStatus?.response === "declined") {
    return null;
  }
  const ref = i.singleValueExtendedProperties?.[0]?.value;
  return { start: at(i.start), end: at(i.end),
    ...(ref ? { ref, id: i.id } : {}) };
}

export function outlookCalendar(http: CalHttp,
  token: () => Promise<string>): CalendarPort {
  const auth = async () => ({ authorization: `Bearer ${await token()}` });

  async function busy(from: number, to: number): Promise<Busy[]> {
    const q = new URLSearchParams({ $top: "100",
      startDateTime: new Date(from).toISOString(),
      endDateTime: new Date(to).toISOString(),
      $select: "id,start,end,showAs,isCancelled,responseStatus",
      $expand: "singleValueExtendedProperties($filter=id eq "
        + `'${OUTLOOK_REF}')` });
    let url = `${GRAPH}/calendarView?${q}`;
    const out: Busy[] = [];
    while (url) {
      const j = jsonOf(await http({ method: "GET", url,
        headers: await auth() }));
      for (const i of (j.value ?? []) as Item[]) {
        const b = busyOf(i);
        if (b) out.push(b);
      }
      url = String(j["@odata.nextLink"] ?? "");
      // the token is only ever sent to Graph itself
      if (url && !url.startsWith("https://graph.microsoft.com/")) {
        throw new Error("the calendar's next page is not Graph's");
      }
    }
    return out;
  }

  const time = (ms: number) =>
    ({ dateTime: new Date(ms).toISOString().slice(0, 19),
      timeZone: "UTC" });
  const body = (e: CalendarEvent) => JSON.stringify({ subject: e.title,
    start: time(e.start), end: time(e.end), showAs: "busy",
    transactionId: `${e.ref}-${e.start}`,
    singleValueExtendedProperties: [{ id: OUTLOOK_REF, value: e.ref }] });

  return {
    busy,
    async create(e) {
      const had = (await busy(e.start, e.end)).find((b) => b.ref === e.ref
        && b.start === e.start && b.end === e.end);
      if (had?.id) return { ok: true, id: had.id };
      const j = jsonOf(await http({ method: "POST", url: `${GRAPH}/events`,
        headers: { ...await auth(), "content-type": "application/json" },
        body: body(e) }));
      return { ok: true, id: String(j.id) };
    },
    async remove(id) {
      const r = await http({ method: "DELETE", headers: await auth(),
        url: `${GRAPH}/events/${encodeURIComponent(id)}` });
      return r.status < 300 || r.status === 404 ? { ok: true }
        : { ok: false, reason: `the calendar answered ${r.status}` };
    },
  };
}
