// The client API as one function of a request: matches the route
// table, finds the seat (bearer token, or the web cookie), runs the
// handler. The route file only hands requests to this.
import { RETRY_AFTER_SECONDS, ROUTES, type ApiSeat, type Route } from
  "@payroll/marketing-client-api";
import { apiPorts } from "./api-ports";
import { authOf, scriptedCode } from "./auth";
import { config, kit } from "./host";
import { SESSION_COOKIE, type Seat } from "./seat";
import { tries } from "./limit-store";
import { clientIp } from "./rate-limit";
import { devicesOf, endDevice, issue, refresh, revokeRefresh,
  seatOfAccess } from "./api-tokens";
import { cleanEmail, openSession, sendCode } from "./sign-in-core";

const MAX_BODY = 1024 * 1024;
const MIN = 60_000;
const json = (status: number, body: unknown, h: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status, headers: {
    "content-type": "application/json", "cache-control": "no-store",
    ...h } });
const fail = (status: number, code: string, message: string) =>
  json(status, { error: { code, message } }, status === 401
    ? { "www-authenticate": "Bearer" } : {});

function match(method: string, parts: string[]):
{ route: Route; id?: string } | "method" | null {
  let wrong = false;
  for (const route of ROUTES) {
    const want = route.path.split("/").filter(Boolean);
    if (want.length !== parts.length) continue;
    let id: string | undefined;
    const same = want.every((w, i) => w.startsWith("{")
      ? ((id = parts[i]), true) : w === parts[i]);
    if (!same) continue;
    if (route.method === method) return { route, ...(id ? { id } : {}) };
    wrong = true;
  }
  return wrong ? "method" : null;
}

const cookieOf = (req: Request, name: string) => req.headers.get("cookie")
  ?.split(";").map((c) => c.trim().split("="))
  .find(([k]) => k === name)?.[1];

type Who = { seat: Seat; device: string | null; cookie: boolean };

async function whoIs(req: Request): Promise<Who | null> {
  const bearer = /^Bearer (\S+)$/.exec(req.headers.get("authorization")
    ?? "")?.[1];
  if (bearer) {
    const r = await seatOfAccess(bearer);
    return r ? { seat: r.seat, device: r.device, cookie: false } : null;
  }
  const session = cookieOf(req, SESSION_COOKIE);
  if (!session) return null;
  const r = await (await kit()).ports.identity.current(session);
  if (!r.ok) return null;
  return { cookie: true, device: null, seat: { session, signer: r.signer,
    client: r.client, reader: r.signer.role === "operator"
      ? "operator" : "client" } };
}

const ipOf = (req: Request) => clientIp(req.headers);

async function bodyOf(req: Request): Promise<unknown | Response> {
  const text = await req.text();
  if (text.length > MAX_BODY) return fail(413, "too-big", "too large");
  try { return text === "" ? {} : JSON.parse(text); } catch {
    return fail(400, "bad-input", "the body is not JSON");
  }
}

/** The tries are counted over 10 minutes: that is the longest wait. */
const tooMany = (secs = RETRY_AFTER_SECONDS) => json(429, { error: {
  code: "too-many", message: "too many tries, wait a few minutes" } },
{ "retry-after": String(secs) });

/** The seat of a request from a bearer token or the web cookie, for
 * the routes beside the API (a download); null when neither is good. */
export async function seatOfRequest(req: Request): Promise<Seat | null> {
  return (await whoIs(req))?.seat ?? null;
}

/** Sign-in routes: e-mailed code in, tokens out. */
async function authRoute(r: Route, req: Request, body: any, ip: string):
Promise<Response> {
  const email = cleanEmail(body.email);
  const w = (k: string, n: number) => tries(`${r.id}:${k}`, n, 10 * MIN);
  const late = Math.max(await w(`ip:${ip}`, 40),
    email ? await w(email, 8) : 0);
  if (late) return tooMany(late);
  if (r.id === "code") {
    const s = await sendCode(email, ip);
    if (typeof s === "object") return tooMany(s.limited);
    if (s === "bad-email") return fail(400, "bad-email", "not an address");
    if (s === "no-provider") return fail(503, "no-provider", "no sign-in");
    // the scripted provider sends nothing: it says the code, as its
    // sign-in page does (never in production: the config refuses it)
    const dev = authOf(config())?.scripted ? scriptedCode(email) : null;
    return json(200, { ok: true, ...(dev ? { devCode: dev } : {}) });
  }
  if (r.id === "token") return tokenRoute(email, body, ip);
  if (r.id === "refresh") {
    const t = await refresh(String(body.refreshToken));
    return t ? json(200, t) : fail(401, "unauthenticated",
      "sign in again");
  }
  await revokeRefresh(String(body.refreshToken));
  return json(200, { ok: true });
}

async function tokenRoute(email: string, body: any, ip: string) {
  const o = await openSession(email, String(body.code), ip);
  if (!o.ok) {
    if (o.error === "limited") return tooMany(o.retryAfter);
    return o.error === "no-provider" ? fail(503, "no-provider", "no sign-in")
      : o.error === "refused" ? fail(403, "refused", "not allowed")
        : fail(401, "bad-code", "that code is not right");
  }
  if (o.signer.role === "operator" || o.client === null) {
    (await kit()).signOut(o.session);
    return fail(403, "wrong-role", "this API is for a client's people");
  }
  return json(200, await issue({ email, signer: o.signer, client: o.client,
    session: o.session, device: body.device }));
}

/** One request of /api/v1/**: `parts` are the segments after v1. */
export async function handleApi(req: Request, parts: string[]):
Promise<Response> {
  const m = match(req.method, parts);
  if (m === null) return fail(404, "not-found", "no such endpoint");
  if (m === "method") return fail(405, "bad-method", "wrong method");
  const { route: r, id } = m;
  const raw = r.method === "POST" ? await bodyOf(req) : {};
  if (raw instanceof Response) return raw;
  const bad = () => r.body && !r.body.safeParse(raw).success
    ? fail(400, "bad-input", "the body is wrong") : null;
  if (r.auth === "none") {
    return bad() ?? authRoute(r, req, raw, ipOf(req));
  }
  const who = await whoIs(req);
  if (!who) return fail(401, "unauthenticated", "sign in first");
  // a form cannot send this type without a preflight, a page of
  // another site cannot pass one
  const jsonType = /^application\/json\s*(;|$)/i.test(
    req.headers.get("content-type") ?? "");
  if (who.cookie && r.method !== "GET" && !jsonType
    && !req.headers.get("x-requested-with")) {
    return fail(403, "csrf", "send this as JSON from the app");
  }
  const slow = r.method === "GET" ? 0 : await writeWait(who, ipOf(req));
  if (slow) return tooMany(slow);
  const refused = bad();
  if (refused) return refused;
  if (r.id === "devices" || r.id === "device-end") {
    return devices(r.id, who, id);
  }
  const sp = new URL(req.url).searchParams;
  const span = sp.get("span") ?? undefined;
  const service = sp.get("service") ?? undefined;
  const out = await r.run!(apiPorts, who.seat as ApiSeat,
    { ...(id ? { id } : {}), body: raw, ...(span ? { span } : {}),
      ...(service ? { service } : {}) });
  return json(out.status, out.body);
}

/** Writes are counted for the person and for the caller: 30 a
 * minute for a person, 120 for an address. */
const writeWait = async (who: Who, ip: string) => Math.max(
  await tries(`write:p:${who.seat.client ?? "-"}/${who.seat.signer.userId}`,
    30, MIN),
  await tries(`write:i:${ip}`, 120, MIN));

async function devices(which: string, who: Who, id?: string) {
  if (who.seat.reader !== "client") {
    return fail(403, "wrong-role", "this API is for a client's people");
  }
  if (which === "devices") return json(200, await devicesOf(who.seat,
    who.device));
  return (await endDevice(who.seat, id!)) ? json(200, { ok: true })
    : fail(404, "not-found", "no such device");
}
