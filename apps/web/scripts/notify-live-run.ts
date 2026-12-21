// LIVE RUN of the notifications (LEDGER 4kg, 4qu, 4rv): the real app,
// the real scheduler hand-over (marketingSendQueued over the pushed
// channel), the real web-push sender signed with a throwaway VAPID
// key, a local stand-in for the browser vendor's push service, the
// real service worker in a headless Chromium. It adds a throwaway
// page and trigger route to the app for the run and takes them away.
//   npx tsx scripts/notify-live-run.ts
import { createECDH, createDecipheriv, hkdfSync, randomBytes }
  from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync }
  from "node:fs";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, makeRun, signInAs, startApp } from "../tests/e2e/kit";
import { fresh } from "../src/server/vapid";

const WEB = path.resolve(import.meta.dirname, "..");
const DEMO = path.join(WEB, "src/app/notify-demo");
const OUT = path.resolve(WEB, "../../docs/verification/u7-run-2.txt");
const PUSH_PORT = 4499;
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };

const PAGE = `import { requireClientPerson } from "../../server/seat";
import { Demo } from "./demo";
export default async function P() {
  await requireClientPerson();
  return <main><h1>notify demo</h1><Demo /></main>;
}
`;
const DEMO_CLIENT = `"use client";
import { Bell } from "../../components/client/bell";
import { NotifyOptIn } from "../../components/client/notify-optin";
export function Demo() {
  return <div><Bell lang="en" /><NotifyOptIn lang="en" /></div>;
}
`;
// One real flow event: a delivery message is queued in the client's
// store, then the scheduler's own hand-over runs over the pushed
// channel. Nothing here is a screen.
const ROUTE = `import { marketingMemoryChannel, marketingSendQueued }
  from "@payroll/marketing/marketing";
import { kit } from "../../../server/host";
import { currentSeat } from "../../../server/seat";
import { pushChannel, tellerOf } from "../../../server/notify-hooks";
import { liveNotifyDeps } from "../../../server/notify-run";
export async function POST() {
  const seat = await currentSeat();
  if (!seat?.client) return new Response("no", { status: 403 });
  const k = await kit();
  const id = "live-" + Date.now();
  const made = await k.ports.store.create(seat.client, "client-message", {
    id, client: seat.client, direction: "out", state: "queued",
    reason: "delivery", at: new Date().toISOString(),
    text: { en: "Your site is ready.", ar: "موقعك جاهز." } } as never);
  const mail = marketingMemoryChannel();
  const env = { store: k.ports.store, now: () => new Date().toISOString() };
  const r = await marketingSendQueued(env as never, seat.client,
    // a midday Gulf clock: at night the push is rightly held (4qu), so
    // the run would depend on when it is started
    pushChannel(mail, tellerOf({ ...liveNotifyDeps(),
      now: () => new Date(new Date().setUTCHours(9, 0, 0, 0)) })),
    async () => "owner@example.test");
  return Response.json({ queued: made.ok, handed: r.ok ? r : r.message,
    mailed: mail.sent.length });
}
`;

/** A browser's push subscription as a real one is made. */
function subscription(endpoint: string) {
  const e = createECDH("prime256v1"); e.generateKeys();
  const auth = randomBytes(16);
  return { e, auth, json: { endpoint, keys: {
    p256dh: e.getPublicKey().toString("base64url"),
    auth: auth.toString("base64url") } } };
}

/** RFC 8291 (aes128gcm): what the browser does with a push. */
function decrypt(body: Buffer, ua: ReturnType<typeof subscription>) {
  const salt = body.subarray(0, 16), idlen = body[20]!;
  const asPub = body.subarray(21, 21 + idlen);
  const data = body.subarray(21 + idlen);
  const secret = ua.e.computeSecret(asPub);
  const uaPub = ua.e.getPublicKey();
  const info = Buffer.concat([Buffer.from("WebPush: info\0"), uaPub,
    asPub]);
  const ikm = Buffer.from(hkdfSync("sha256", secret, ua.auth, info, 32));
  const cek = Buffer.from(hkdfSync("sha256", ikm, salt,
    "Content-Encoding: aes128gcm\0", 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt,
    "Content-Encoding: nonce\0", 12));
  const d = createDecipheriv("aes-128-gcm", cek, nonce);
  d.setAuthTag(data.subarray(data.length - 16));
  const plain = Buffer.concat([d.update(data.subarray(0,
    data.length - 16)), d.final()]);
  return plain.subarray(0, plain.lastIndexOf(2)).toString("utf8");
}

type Got = { headers: Record<string, string | string[] | undefined>;
  body: Buffer };
/** The local stand-in for the browser vendor's push service. */
function pushService(dir: string, got: Got[]) {
  const key = path.join(dir, "k.pem"), crt = path.join(dir, "c.pem");
  spawnSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes",
    "-keyout", key, "-out", crt, "-days", "1", "-subj", "/CN=localhost"]);
  const s = createServer({ key: readFileSync(key), cert: readFileSync(crt) },
    (req, res) => {
      const parts: Buffer[] = [];
      req.on("data", (c) => parts.push(c));
      req.on("end", () => { got.push({ headers: req.headers,
        body: Buffer.concat(parts) }); res.statusCode = 201; res.end(); });
    });
  return new Promise<{ close(): void }>((ok) =>
    s.listen(PUSH_PORT, () => ok(s)));
}

async function main() {
  mkdirSync(path.join(DEMO, "trigger"), { recursive: true });
  writeFileSync(path.join(DEMO, "page.tsx"), PAGE);
  writeFileSync(path.join(DEMO, "demo.tsx"), DEMO_CLIENT);
  writeFileSync(path.join(DEMO, "trigger/route.ts"), ROUTE);
  const dir = mkdtempSync(path.join(tmpdir(), "push-"));
  const got: Got[] = [];
  const svc = await pushService(dir, got);
  const keys = fresh();
  const app = await startApp(makeRun(), 3177, {
    VAPID_PUBLIC_KEY: keys.publicKey, VAPID_PRIVATE_KEY: keys.privateKey,
    VAPID_SUBJECT: "https://example.invalid",
    NODE_TLS_REJECT_UNAUTHORIZED: "0" });
  const browser = await chromium.launch();
  try { await run(browser, app.url, got); } finally {
    await browser.close(); app.stop(); svc.close();
    rmSync(DEMO, { recursive: true, force: true });
  }
}

type Page = import("playwright").Page;

async function run(browser: Awaited<ReturnType<typeof chromium.launch>>,
  base: string, got: Got[]) {
  const ua = subscription(`https://localhost:${PUSH_PORT}/push/1`);
  const ctx = await browser.newContext({ permissions: ["notifications"],
    viewport: { width: 390, height: 844 } });
  await ctx.grantPermissions(["notifications"], { origin: base });
  // tsx adds a naming helper to functions it sends to the page
  await ctx.addInitScript("window.__name = (f) => f;");
  await ctx.addInitScript((s: unknown) => {
    // This sandbox cannot reach a browser vendor's push service, so
    // the one call that needs it answers with a made subscription.
    PushManager.prototype.subscribe = async () => ({
      toJSON: () => s, unsubscribe: async () => true } as never);
    PushManager.prototype.getSubscription = async () => null;
    // headless Chromium reports "denied" with no one to ask
    if (Notification.permission !== "granted") {
      Object.defineProperty(Notification, "permission",
        { get: () => "granted" });
      Notification.requestPermission = async () => "granted";
    }
  }, ua.json);
  const page = await ctx.newPage();
  const posts: string[] = [];
  page.on("response", (r: any) => {
    if (r.url().includes("/api/v1/devices/push")
      && r.request().method() === "POST") {
      posts.push(`POST /api/v1/devices/push -> ${r.status()}`);
    }
  });
  await signInAs(page, base, "owner");
  await page.goto(`${base}/notify-demo`);
  const cdp = await ctx.newCDPSession(page);
  let regId = "";
  cdp.on("ServiceWorker.workerRegistrationUpdated", (e: any) => {
    regId = e.registrations?.[0]?.registrationId ?? regId; });
  await cdp.send("ServiceWorker.enable");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
  });
  say("service worker /sw.js registered and ready (the PWA's own)");
  await page.reload();
  const btn = page.locator("[data-notify-optin] button");
  await btn.waitFor({ timeout: 20000 });
  await btn.click();
  await page.waitForSelector('[data-notify-optin="on"]');
  say(`opted in; ${posts.join("; ")}`);
  await fire(page, base, cdp, () => regId, got, ua);
  await ctx.close();
}

async function fire(page: Page, base: string, cdp: any,
  regId: () => string, got: Got[], ua: ReturnType<typeof subscription>) {
  const r = await page.evaluate(async (u: string) => (await fetch(u,
    { method: "POST" })).json(), `${base}/notify-demo/trigger`);
  say(`event: a delivery message queued; the scheduler's hand-over `
    + `ran -> ${JSON.stringify(r)}`);
  for (let i = 0; i < 50 && got.length === 0; i++) {
    await new Promise((ok) => setTimeout(ok, 100));
  }
  if (got.length === 0) throw new Error("no push reached the service");
  const g = got[0]!;
  say(`push service received a POST: content-encoding `
    + `${g.headers["content-encoding"]}, ttl ${g.headers["ttl"]}, `
    + `authorization ${String(g.headers["authorization"]).slice(0, 12)}`
    + `..., ${g.body.length} encrypted bytes`);
  const payload = decrypt(g.body, ua);
  say(`browser decrypts it: ${payload}`);
  const worker = page.context().serviceWorkers()[0]!;
  await worker.evaluate(() => {
    const s = self as any;
    s.__shown = [];
    const o = s.registration.showNotification.bind(s.registration);
    s.registration.showNotification = (t: string, x: any) => {
      s.__shown.push({ title: t, body: x.body, tag: x.tag, lang: x.lang,
        dir: x.dir, url: x.data.url });
      return o(t, x).catch(() => undefined);
    };
  });
  await cdp.send("ServiceWorker.deliverPushMessage", {
    origin: new URL(base).origin, registrationId: regId(),
    data: payload });
  await page.waitForTimeout(800);
  say(`sw.js push event reached the worker; it called `
    + `showNotification with: ${JSON.stringify(
      await worker.evaluate(() => (self as any).__shown))}`);
  const bell = page.locator("[data-bell]");
  await page.reload();
  await page.waitForFunction(() => document.querySelector("[data-bell]")
    ?.getAttribute("data-bell") !== "0");
  say(`bell unread count: ${await bell.getAttribute("data-bell")}`);
  say("LIMITS: this sandbox cannot reach a browser vendor's push "
    + "service, so a local https stand-in took its place and "
    + "pushManager.subscribe answered with a made subscription (a real "
    + "P-256 key). The decrypted payload was handed to the worker "
    + "through the browser's own test hook; headless Chromium draws no "
    + "banner, so the worker's showNotification call is what was seen.");
  writeFileSync(OUT, `U7 live run 2, ${new Date().toISOString()}\n`
    + log.join("\n") + "\n");
}

main().catch((e) => { say(`FAILED: ${e?.stack ?? e}`); process.exit(1); });
