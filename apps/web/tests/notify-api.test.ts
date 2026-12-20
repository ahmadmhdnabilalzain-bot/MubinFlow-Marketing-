import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { forgetTries } from "../src/server/api-tokens";
import { handleApi } from "../src/server/api-v1";
import { scriptedCode } from "../src/server/auth";
import { theNotifyStore } from "../src/server/notify-store";
import { notify, doublePort } from "../src/server/notify-port";
import { fresh } from "../src/server/vapid";
import { CLIENT, jobWorld } from "./job-world";

// LEDGER 4qu: the devices and the bell, over the real API route, for
// two clients at once. Nothing reaches a real device (the double).
process.env["MARKETING_AUTH"] = "scripted";
process.env["MARKETING_OPERATOR_EMAILS"] = "ops@agency.example";
Object.assign(process.env, { VAPID_PUBLIC_KEY: fresh().publicKey,
  VAPID_PRIVATE_KEY: fresh().privateKey, VAPID_SUBJECT: "https://x.test" });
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
beforeEach(forgetTries);

const U = "http://x/marketing/api/v1";
const call = async (method: string, path: string, token?: string,
  body?: unknown) => {
  const r = await handleApi(new Request(`${U}${path}`, { method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}),
      "x-forwarded-for": "10.1.1.1",
      ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}) }),
  path.split("/").filter(Boolean));
  return { status: r.status, body: await r.json() as any };
};
async function login(email: string) {
  await call("POST", "/auth/code", undefined, { email });
  const t = await call("POST", "/auth/token", undefined,
    { email, code: scriptedCode(email)! });
  return t.body.accessToken as string;
}
const web = (n: number) => ({ kind: "web", lang: "ar",
  endpoint: `https://push.test/e2e/${n}`, keys: { p256dh: "p".repeat(20),
    auth: "a".repeat(20) } });

describe("devices and the bell over the API", () => {
  it("needs a sign-in, and gives the key a browser subscribes with",
    async () => {
      expect((await call("POST", "/devices/push", undefined, web(1)))
        .status).toBe(401);
      const t = await login(OWNER);
      const k = await call("GET", "/devices/push/key", t);
      expect(k.status).toBe(200);
      expect(k.body.key).toMatch(/^B[\w-]{80,}$/);
    });
  it("says push is off (503) when no keys are set", async () => {
    const was = { ...process.env };
    delete process.env["VAPID_PUBLIC_KEY"];
    const t = await login(OWNER);
    expect((await call("GET", "/devices/push/key", t)).status).toBe(503);
    Object.assign(process.env, was);
  });
  it("keeps a device for the signed-in client only, and no other can"
    + " end it", async () => {
    const a = await login(OWNER), b = await login(OTHER);
    const saved = await call("POST", "/devices/push", a, web(2));
    expect(saved.status).toBe(200);
    const id = saved.body.id as string;
    const store = theNotifyStore();
    expect((await store.subsOf(CLIENT)).map((s) => s.id)).toContain(id);
    expect((await store.subsOf("olive-cafe")).map((s) => s.id))
      .not.toContain(id);
    expect((await call("DELETE", `/devices/push/${id}`, b)).status)
      .toBe(404);
    expect((await store.subsOf(CLIENT)).map((s) => s.id)).toContain(id);
    expect((await call("DELETE", `/devices/push/${id}`, a)).status)
      .toBe(200);
    expect((await store.subsOf(CLIENT)).map((s) => s.id))
      .not.toContain(id);
  });
  it("refuses a body that names a client, or a bad device", async () => {
    const a = await login(OWNER);
    expect((await call("POST", "/devices/push", a,
      { ...web(3), client: "olive-cafe" })).status).toBe(400);
    expect((await call("POST", "/devices/push", a,
      { kind: "web" })).status).toBe(400);
  });
  it("lists my news with the unread count, and marks it read",
    async () => {
      const a = await login(OWNER), b = await login(OTHER);
      const d = { store: theNotifyStore(), port: doublePort(),
        now: () => new Date("2026-12-20T08:00:00Z") };
      await notify(d, { client: CLIENT, kind: "concepts-ready" });
      await notify(d, { client: "olive-cafe", kind: "site-live" });
      const mine = await call("GET", "/notifications", a);
      expect(mine.body.unread).toBeGreaterThanOrEqual(1);
      expect(JSON.stringify(mine.body)).toContain("concepts are ready");
      expect(JSON.stringify(mine.body)).not.toContain("website is live");
      expect((await call("POST", "/notifications/read", a)).status)
        .toBe(200);
      expect((await call("GET", "/notifications", a)).body.unread).toBe(0);
      expect((await call("GET", "/notifications", b)).body.unread)
        .toBeGreaterThanOrEqual(1);
    });
});
