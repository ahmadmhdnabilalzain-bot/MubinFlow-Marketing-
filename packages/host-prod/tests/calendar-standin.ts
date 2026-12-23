// Local stand-ins of the two calendar services, answering as their
// published pages say (Calendar API v3 events; Microsoft Graph v1.0
// calendarView, events; both OAuth code flows). No live call is made.
import type { CalHttp, CalReply, CalRequest }
  from "@payroll/marketing-site-booking";

export type Ev = { id: string; start: number; end: number; ref?: string;
  free?: boolean };

export function calendars() {
  const events = { google: [] as Ev[], outlook: [] as Ev[] };
  const down = { google: false, outlook: false };
  const revoked = { google: false, outlook: false };
  const posts = { google: 0, outlook: 0 };
  const seen: { url: string; auth: string }[] = [];
  let n = 0, turn = 0;
  const json = (status: number, v: unknown): CalReply =>
    ({ status, body: JSON.stringify(v) });
  const iso = (ms: number) => new Date(ms).toISOString();

  function token(p: "google" | "outlook", r: CalRequest): CalReply {
    const f = new URLSearchParams(r.body);
    if (f.get("client_secret") !== `${p}-secret-0001`) {
      return json(401, { error: "invalid_client" });
    }
    if (revoked[p]) return json(400, { error: "invalid_grant" });
    const first = f.get("grant_type") === "authorization_code";
    if (first && f.get("code") !== `${p}-code`) {
      return json(400, { error: "invalid_grant" });
    }
    return json(200, { access_token: `${p}-access-${++turn}`,
      expires_in: 3599, ...(first || p === "outlook"
        ? { refresh_token: `${p}-refresh-${turn}` } : {}) });
  }

  function list(p: "google" | "outlook", u: URL): CalReply {
    const g = p === "google";
    const from = Date.parse(u.searchParams.get(g ? "timeMin"
      : "startDateTime")!);
    const to = Date.parse(u.searchParams.get(g ? "timeMax"
      : "endDateTime")!);
    const hit = events[p].filter((e) => e.start < to && from < e.end);
    if (g) return json(200, { items: hit.map((e) => ({ id: e.id,
      status: "confirmed", ...(e.free ? { transparency: "transparent" }
        : {}), start: { dateTime: iso(e.start) },
      end: { dateTime: iso(e.end) }, ...(e.ref ? { extendedProperties:
        { private: { mubinflowRef: e.ref } } } : {}) })) });
    const at = (ms: number) => ({ dateTime: iso(ms).slice(0, -1),
      timeZone: "UTC" });
    return json(200, { value: hit.map((e) => ({ id: e.id,
      showAs: e.free ? "free" : "busy", start: at(e.start),
      end: at(e.end), ...(e.ref ? { singleValueExtendedProperties:
        [{ id: "x", value: e.ref }] } : {}) })) });
  }

  function add(p: "google" | "outlook", r: CalRequest): CalReply {
    const b = JSON.parse(r.body!);
    const at = (w: { dateTime: string }) => Date.parse(
      w.dateTime.endsWith("Z") ? w.dateTime : `${w.dateTime}Z`);
    posts[p] += 1;
    const id = `${p}-ev-${++n}=`;
    events[p].push({ id, start: at(b.start), end: at(b.end),
      ref: p === "google" ? b.extendedProperties.private.mubinflowRef
        : b.singleValueExtendedProperties[0].value });
    return json(p === "google" ? 200 : 201, { id });
  }

  const http: CalHttp = async (r) => {
    const u = new URL(r.url);
    const p = u.host.includes("google") ? "google" : "outlook";
    seen.push({ url: r.url, auth: r.headers?.authorization ?? "" });
    if (down[p]) throw new Error("the operation timed out");
    if (u.pathname.endsWith("/token")) return token(p, r);
    if (!r.headers?.authorization?.startsWith(`Bearer ${p}-access`)) {
      return json(401, {});
    }
    if (r.method === "GET") return list(p, u);
    if (r.method === "POST") return add(p, r);
    const id = decodeURIComponent(u.pathname.split("/").pop()!);
    const at = events[p].findIndex((e) => e.id === id);
    if (at < 0) return json(p === "google" ? 410 : 404, {});
    events[p].splice(at, 1);
    return { status: 204, body: "" };
  };
  /** An event the client put in their own calendar. */
  const theirs = (p: "google" | "outlook", start: number, end: number,
    free = false) => {
    events[p].push({ id: `own-${++n}`, start, end, free });
  };
  return { http, events, down, revoked, posts, seen, theirs };
}
export type Calendars = ReturnType<typeof calendars>;
