import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi }
  from "vitest";
import { ROUTES } from "@payroll/marketing-client-api";
import { forgetTries } from "../src/server/api-tokens";
import { handleApi } from "../src/server/api-v1";
import { scriptedCode } from "../src/server/auth";
import { CLIENT, jobWorld } from "./job-world";

// LEDGER 4qu, 4qw: the client API. E-mailed code in, tokens out;
// every read and act as a bearer; one client never sees another.
process.env["MARKETING_AUTH"] = "scripted";
// push is on for the run: the key route answers only with keys set
Object.assign(process.env, { VAPID_PUBLIC_KEY: "BKEY-test",
  VAPID_PRIVATE_KEY: "test", VAPID_SUBJECT: "https://x.test" });
process.env["MARKETING_OPERATOR_EMAILS"] = "ops@agency.example";
const OWNER = "owner@kestrel.example";
const OTHER = "boss@olive.example";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;

beforeAll(async () => {
  w = await jobWorld();
  const s = w.kit.ports.store, at = new Date().toISOString();
  await s.create("operator-own", "client-number", { client:
    "operator-own", n: 13, owner: "olive-cafe", at });
  await s.create("olive-cafe", "client-file", { client: "olive-cafe",
    number: "C-0013", strict: true, createdAt: at });
  await s.create("olive-cafe", "signup-account", { client: "olive-cafe",
    business: "Olive Cafe", email: OTHER, mobile: "+971500000002",
    createdAt: at });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });
afterEach(() => { vi.useRealTimers(); });
// each test counts its own tries
beforeEach(forgetTries);

const URL0 = "http://x/marketing/api/v1";
const call = async (method: string, path: string, o: {
  token?: string; body?: unknown; headers?: Record<string, string>;
  ip?: string } = {}) => {
  const [p, q] = path.split("?");
  const r = await handleApi(new Request(`${URL0}${path}`, { method,
    headers: { ...(o.token ? { authorization: `Bearer ${o.token}` } : {}),
      ...(o.body ? { "content-type": "application/json" } : {}),
      "x-forwarded-for": o.ip ?? "10.0.0.1", ...o.headers },
    ...(o.body ? { body: JSON.stringify(o.body) } : {}) }),
  p!.split("/").filter(Boolean));
  void q;
  return { status: r.status, body: await r.json() as any };
};
async function login(email: string, ip = "10.0.0.9", device = "phone") {
  await call("POST", "/auth/code", { body: { email }, ip });
  return call("POST", "/auth/token", { ip, body: { email, device,
    code: scriptedCode(email)! } });
}

describe("sign-in by e-mailed code only", () => {
  it("gives tokens for the right code, once", async () => {
    const t = await login(OWNER);
    expect(t.status).toBe(200);
    expect(t.body).toMatchObject({ tokenType: "Bearer", expiresIn: 900 });
    const again = await call("POST", "/auth/token", { body: { email:
      OWNER, code: scriptedCode(OWNER) ?? "000000" }, ip: "10.0.0.8" });
    expect(again.status).toBe(401);
  });
  it("refuses a wrong code and an unknown address alike", async () => {
    await call("POST", "/auth/code", { body: { email: OWNER },
      ip: "10.0.0.7" });
    const bad = await call("POST", "/auth/token", { ip: "10.0.0.7",
      body: { email: OWNER, code: "000000" } });
    const nobody = await call("POST", "/auth/token", { ip: "10.0.0.7",
      body: { email: "no@one.example", code: "123456" } });
    expect(bad.status).toBe(401);
    expect(nobody.status).toBe(401);
    expect(bad.body).toEqual(nobody.body);
  });
  it("takes no phone number as a way in", async () => {
    const r = await call("POST", "/auth/token", { body: {
      phone: "+971500000000", code: "123456" } });
    expect(r.status).toBe(400);
    expect(ROUTES.map((x) => x.path).join()).not.toMatch(/phone|sms/);
  });
  it("gives the operator no token", async () => {
    const t = await login("ops@agency.example", "10.0.0.6");
    expect(t.status).toBe(403);
  });
  it("limits the tries", async () => {
    const codes = [] as number[];
    for (let i = 0; i < 10; i++) {
      codes.push((await call("POST", "/auth/code", { ip: "10.9.9.9",
        body: { email: "spam@x.example" } })).status);
    }
    expect(codes).toContain(429);
    expect(codes[0]).toBe(200);
  });
  it("says in a Retry-After header when to try again", async () => {
    let last: Response | null = null;
    for (let i = 0; i < 12 && last?.status !== 429; i++) {
      last = await handleApi(new Request(`${URL0}/auth/code`, {
        method: "POST", body: JSON.stringify({ email: "wait@x.example" }),
        headers: { "content-type": "application/json",
          "x-forwarded-for": "10.9.9.10" } }), ["auth", "code"]);
    }
    expect(last?.status).toBe(429);
    expect(last?.headers.get("retry-after")).toBe("600");
  });
});

describe("every endpoint, with a bearer token", () => {
  const seatRoutes = ROUTES.filter((r) => r.auth === "seat"
    && r.method === "GET" && !r.path.includes("{"));
  it("refuses a request with no sign-in", async () => {
    for (const r of ROUTES.filter((x) => x.auth === "seat")) {
      const path = r.path.replace("{id}", "x");
      const o = await call(r.method, path,
        r.body ? { body: { text: "x" } } : {});
      expect(o.status, r.id).toBe(401);
    }
  });
  it("refuses a made-up token", async () => {
    expect((await call("GET", "/me", { token: "mfa_nope" })).status)
      .toBe(401);
  });
  it("answers 200 in its schema", async () => {
    const { body } = await login(OWNER, "10.0.1.1");
    const all: string[] = [];
    for (const r of seatRoutes) {
      const o = await call("GET", r.path, { token: body.accessToken });
      expect(o.status, r.id).toBe(200);
      expect(r.response.safeParse(o.body).success, r.id).toBe(true);
      all.push(JSON.stringify(o.body));
    }
    const me = await call("GET", "/me", { token: body.accessToken });
    expect(me.body).toMatchObject({ client: CLIENT,
      business: "Kestrel Bakery", phone: "+971500000000" });
    const keys = [...all.join("").matchAll(/"([a-zA-Z]+)":/g)]
      .map((m) => m[1]!);
    const priced = /price|cost|fils|aed|gross|vat|fee|pay|invoice/i;
    expect(keys.filter((k) => priced.test(k))).toEqual([]);
  });
  it("lists the order with its stage, and one with its timeline",
    async () => {
      const { body } = await login(OWNER, "10.0.1.2");
      const list = await call("GET", "/orders", { token: body.accessToken });
      expect(list.body.orders).toHaveLength(1);
      expect(list.body.orders[0]).toMatchObject({ id: w.orderId,
        job: w.job, stage: "received", state: "awaiting-payment" });
      const one = await call("GET", `/orders/${w.orderId}`,
        { token: body.accessToken });
      expect(one.status).toBe(200);
      expect(one.body.timeline[0]).toMatchObject({ kind: "opened" });
      expect((await call("GET", "/orders/nope", { token:
        body.accessToken })).status).toBe(404);
    });
  it("keeps answers, and refuses a bad body", async () => {
    const { body } = await login(OWNER, "10.0.1.3");
    const ok = await call("POST", "/questions/answers", { token:
      body.accessToken, body: { answers: { "who.for": "Families" } } });
    expect(ok.status).toBe(200);
    const g = await w.kit.ports.store.get(CLIENT, "intake", CLIENT);
    expect(g.ok && g.record.notesData).toContain("Answer who.for: Families");
    expect((await call("POST", "/questions/answers", { token:
      body.accessToken, body: { answers: { "a b": "x" } } })).status)
      .toBe(400);
  });
  it("says so where no chat can take a message", async () => {
    const { body } = await login(OWNER, "10.0.1.4");
    for (const [p, why] of [["/messages", "not-open"],
      ["/brief/confirm", "no-chat"]] as const) {
      const o = await call("POST", p, { token: body.accessToken,
        body: { text: "hello" } });
      expect([o.status, o.body.error?.code], p).toEqual([409, why]);
      expect((await call("POST", p, { token: body.accessToken,
        body: { text: "" } })).status).toBe(400);
    }
  });
});

describe("one client never reads another's", () => {
  it("shows each its own, and 404 for the other's order", async () => {
    const a = (await login(OWNER, "10.0.2.1")).body.accessToken;
    const b = (await login(OTHER, "10.0.2.2")).body.accessToken;
    const mine = await call("GET", "/orders", { token: a });
    const theirs = await call("GET", "/orders", { token: b });
    expect(mine.body.orders).toHaveLength(1);
    expect(theirs.body.orders).toEqual([]);
    expect((await call("GET", `/orders/${w.orderId}`, { token: b }))
      .status).toBe(404);
    const me = await call("GET", "/me", { token: b });
    expect(me.body).toMatchObject({ client: "olive-cafe",
      business: "Olive Cafe" });
    expect(JSON.stringify(theirs.body) + JSON.stringify(me.body))
      .not.toContain("Kestrel");
  });
  it("lets a person sign out only their own devices", async () => {
    const a = await login(OWNER, "10.0.2.3", "tablet");
    const b = (await login(OTHER, "10.0.2.4")).body.accessToken;
    const del = await call("DELETE", `/auth/devices/${a.body.device}`,
      { token: b });
    expect(del.status).toBe(404);
    expect((await call("GET", "/me", { token: a.body.accessToken }))
      .status).toBe(200);
  });
});

describe("the token flow", () => {
  it("refreshes once; a used refresh token ends the device", async () => {
    const t = (await login(OWNER, "10.0.3.1")).body;
    const n = await call("POST", "/auth/refresh", { body: {
      refreshToken: t.refreshToken }, ip: "10.0.3.1" });
    expect(n.status).toBe(200);
    expect((await call("GET", "/me", { token: n.body.accessToken }))
      .status).toBe(200);
    // the old access token is gone, and replaying the old refresh
    // token ends the device, newest tokens included
    expect((await call("GET", "/me", { token: t.accessToken })).status)
      .toBe(401);
    const replay = await call("POST", "/auth/refresh", { body: {
      refreshToken: t.refreshToken }, ip: "10.0.3.1" });
    expect(replay.status).toBe(401);
    expect((await call("GET", "/me", { token: n.body.accessToken }))
      .status).toBe(401);
  });
  it("lets an access token lapse after 15 minutes", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const t = (await login(OWNER, "10.0.3.2")).body;
    vi.setSystemTime(Date.now() + 16 * 60_000);
    expect((await call("GET", "/me", { token: t.accessToken })).status)
      .toBe(401);
    const n = await call("POST", "/auth/refresh", { body: {
      refreshToken: t.refreshToken }, ip: "10.0.3.2" });
    expect(n.status).toBe(200);
  });
  it("lets a refresh token lapse after 30 days", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const t = (await login(OWNER, "10.0.3.3")).body;
    vi.setSystemTime(Date.now() + 31 * 86_400_000);
    expect((await call("POST", "/auth/refresh", { body: {
      refreshToken: t.refreshToken }, ip: "10.0.3.3" })).status).toBe(401);
  });
  it("lists devices, and revokes one", async () => {
    const t = (await login(OWNER, "10.0.3.4", "my-iphone")).body;
    const l = await call("GET", "/auth/devices", { token: t.accessToken });
    expect(l.body.devices.find((d: any) => d.id === t.device))
      .toMatchObject({ name: "my-iphone", current: true });
    const r = await call("POST", "/auth/revoke", { body: {
      refreshToken: t.refreshToken }, ip: "10.0.3.4" });
    expect(r.status).toBe(200);
    expect((await call("GET", "/me", { token: t.accessToken })).status)
      .toBe(401);
  });
  it("never gives two pairs when a refresh token is sent twice at once",
    async () => {
      const t = (await login(OWNER, "10.0.3.6")).body;
      const both = await Promise.all([1, 2].map(() => call("POST",
        "/auth/refresh", { body: { refreshToken: t.refreshToken },
          ip: "10.0.3.6" })));
      // a token used twice is a copied one: never two live pairs, and
      // the device ends
      expect(both.filter((r) => r.status === 200).length)
        .toBeLessThanOrEqual(1);
      for (const r of both) {
        if (r.status === 200) {
          expect((await call("GET", "/me", { token: r.body.accessToken }))
            .status).toBe(401);
        }
      }
    });
  it("counts tries by the proxy's address, not a written one", async () => {
    const s = [] as number[];
    for (let i = 0; i < 45; i++) {
      s.push((await call("POST", "/auth/refresh", {
        ip: `7.7.${i}.1, 10.7.7.7`,
        body: { refreshToken: "mfr_not-a-real-token" } })).status);
    }
    expect(s).toContain(429);
  });
  it("limits refresh tries", async () => {
    const s = [] as number[];
    for (let i = 0; i < 45; i++) {
      s.push((await call("POST", "/auth/refresh", { ip: "10.8.8.8",
        body: { refreshToken: "mfr_not-a-real-token" } })).status);
    }
    expect(s).toContain(429);
  });
});

describe("limits answer 429 with a wait", () => {
  it("says how long to wait, on codes and on writes", async () => {
    const raw = (path: string, init: RequestInit) => handleApi(
      new Request(`${URL0}${path}`, init), path.split("/").filter(Boolean));
    let r!: Response;
    for (let i = 0; i < 10; i++) {
      r = await raw("/auth/code", { method: "POST", headers: {
        "content-type": "application/json", "x-forwarded-for": "10.5.5.5" },
      body: JSON.stringify({ email: "spam2@x.example" }) });
    }
    expect(r.status).toBe(429);
    expect(Number(r.headers.get("retry-after"))).toBeGreaterThan(0);
    const t = (await login(OWNER, "10.5.5.6")).body;
    for (let i = 0; i < 40; i++) {
      r = await raw("/messages", { method: "POST", headers: {
        authorization: `Bearer ${t.accessToken}`,
        "content-type": "application/json", "x-forwarded-for": "10.5.5.6" },
      body: JSON.stringify({ text: "hello" }) });
    }
    expect(r.status).toBe(429);
    expect(Number(r.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});

describe("the web cookie", () => {
  it("reads as the same person, and needs JSON to act", async () => {
    const k = w.owner.session;
    const h = { cookie: `mf_session=${k}` };
    expect((await call("GET", "/me", { headers: h })).status).toBe(200);
    const bare = await call("POST", "/messages", { headers: h });
    expect(bare.status).toBe(403);
  });
  it("refuses a form post that only has json in a parameter", async () => {
    const h = { cookie: `mf_session=${w.owner.session}`,
      "content-type": "text/plain;x=json" };
    const r = await handleApi(new Request(`${URL0}/messages`, {
      method: "POST", headers: h, body: JSON.stringify({ text: "hi" }) }),
    ["messages"]);
    expect(r.status).toBe(403);
  });
  it("answers 404 and 405 for what is not there", async () => {
    expect((await call("GET", "/nothing")).status).toBe(404);
    expect((await call("DELETE", "/me")).status).toBe(405);
  });
});
