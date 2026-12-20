// A mock of the client API built from the route table: it matches
// paths and methods from ROUTES, checks bodies with each route's own
// schema and answers with fixtures parsed by the route's response
// schema. Sign-in follows the real rules: access 15 minutes, a refresh
// token that works once, and a reused one ends its device.
import { ROUTES, type Route } from "@payroll/marketing-client-api";
import { FIXTURES } from "./fixtures";

export type Clock = { now: number };
type Dev = { id: string; name: string; refresh: string; spent: Set<string>;
  alive: boolean };
export type Seen = { method: string; path: string; headers: Headers;
  body: unknown };

let n = 0;
const rand = () => Math.random().toString(36).slice(2);
const token = (p: string) => `${p}_${++n}_${rand()}`;
const json = (status: number, body: unknown, h: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status,
    headers: { "content-type": "application/json", ...h } });
const err = (s: number, code: string, h: HeadersInit = {}) =>
  json(s, { error: { code, message: code } }, h);

export function mockApi(clock: Clock, o: { role?: string } = {}) {
  const devices = new Map<string, Dev>();
  const access = new Map<string, { dev: string; until: number }>();
  const seen: Seen[] = [];
  const inject: { id: string; status: number; headers?: HeadersInit }[] = [];
  let refreshes = 0;

  function mint(d: Dev) {
    for (const [k, a] of access) if (a.dev === d.id) access.delete(k);
    d.spent.add(d.refresh);
    d.refresh = token("mfr");
    const a = token("mfa");
    access.set(a, { dev: d.id, until: clock.now + 900_000 });
    return { tokenType: "Bearer", accessToken: a, expiresIn: 900,
      refreshToken: d.refresh, refreshExpiresIn: 2_592_000, device: d.id };
  }
  const issue = (name: string) => {
    const d: Dev = { id: `dev_${++n}`, name, refresh: "", alive: true,
      spent: new Set() };
    devices.set(d.id, d);
    return mint(d);
  };
  function refresh(t: string) {
    refreshes++;
    for (const d of devices.values()) {
      if (!d.alive) continue;
      if (d.spent.has(t)) { end(d.id); return err(401, "unauthenticated"); }
      if (d.refresh === t) return json(200, mint(d));
    }
    return err(401, "unauthenticated");
  }
  function end(id: string) {
    const d = devices.get(id);
    if (!d || !d.alive) return false;
    d.alive = false;
    for (const [k, a] of access) if (a.dev === id) access.delete(k);
    return true;
  }
  const who = (req: Request) => {
    const t = /^Bearer (\S+)$/.exec(req.headers.get("authorization") ?? "");
    const a = t ? access.get(t[1]!) : undefined;
    return a && a.until > clock.now && devices.get(a.dev)?.alive
      ? a.dev : null;
  };

  function find(method: string, path: string, base: string) {
    const parts = path.slice(base.length).split("/").filter(Boolean);
    for (const r of ROUTES) {
      const want = r.path.split("/").filter(Boolean);
      if (want.length !== parts.length || r.method !== method) continue;
      let id: string | undefined;
      if (want.every((w, i) => w.startsWith("{")
        ? ((id = decodeURIComponent(parts[i]!)), true) : w === parts[i])) {
        return { r, id };
      }
    }
    return null;
  }

  async function handle(url: string, init: RequestInit): Promise<Response> {
    const u = new URL(url);
    const base = "/marketing/api/v1";
    const method = init.method ?? "GET";
    const headers = new Headers(init.headers);
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    seen.push({ method, path: u.pathname.slice(base.length) + u.search,
      headers, body });
    const m = find(method, u.pathname, base);
    if (!m) return err(404, "not-found");
    const shot = inject.findIndex((x) => x.id === m.r.id);
    if (shot >= 0) {
      const [x] = inject.splice(shot, 1);
      return err(x!.status, "injected", x!.headers);
    }
    if (m.r.body && !m.r.body.safeParse(body ?? {}).success) {
      return err(400, "bad-input");
    }
    return m.r.auth === "none" ? open(m.r, body) : seat(m.r, m.id, headers);
  }

  function open(r: Route, body: any) {
    if (r.id === "code") return json(200, FIXTURES["code"]);
    if (r.id === "token") {
      return body.code === "123456" ? json(200, issue(body.device ?? "x"))
        : err(401, "bad-code");
    }
    if (r.id === "refresh") return refresh(body.refreshToken);
    for (const d of devices.values()) {
      if (d.refresh === body.refreshToken
        || d.spent.has(body.refreshToken)) end(d.id);
    }
    return json(200, { ok: true });
  }

  function seat(r: Route, id: string | undefined, h: Headers) {
    const dev = who(new Request("http://x", { headers: h }));
    if (!dev) return err(401, "unauthenticated");
    if (o.role === "operator") return err(403, "wrong-role");
    if (r.id === "devices") return json(200, { devices:
      [...devices.values()].filter((d) => d.alive).map((d) => ({ id: d.id,
        name: d.name, createdAt: "2026-12-20", lastUsedAt: "2026-12-20",
        current: d.id === dev })) });
    if (r.id === "device-end") {
      return end(id!) ? json(200, { ok: true }) : err(404, "not-found");
    }
    if (r.id === "order" && id === "missing") return err(404, "not-found");
    if (r.id === "say" && (seen.at(-1)!.body as any).text === "busy") {
      return err(409, "refused");
    }
    return json(200, r.response.parse(FIXTURES[r.id]));
  }

  return { fetch: handle, seen, inject, devices, access,
    get refreshes() { return refreshes; },
    /** A copy of a stolen refresh token, sent by someone else. */
    replay: (t: string) => handle("http://x/marketing/api/v1/auth/refresh",
      { method: "POST", body: JSON.stringify({ refreshToken: t }) }) };
}
