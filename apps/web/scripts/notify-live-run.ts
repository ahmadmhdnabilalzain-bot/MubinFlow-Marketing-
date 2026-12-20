// LIVE RUN of the notifications (LEDGER 4kg, 4qu): the real app, the
// real service worker, a local headless Chromium, a development VAPID
// key, the double in place of any real push service. It adds a
// throwaway page and trigger route to the app for the run, and takes
// them away again. Output: docs/verification/u7-run.txt.
//   npx tsx scripts/notify-live-run.ts
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createECDH, randomBytes } from "node:crypto";
import webpush from "web-push";
import { chromium, makeRun, signInAs, startApp }
  from "../tests/e2e/kit";

const WEB = path.resolve(import.meta.dirname, "..");
const DEMO = path.join(WEB, "src/app/notify-demo");
const OUT = path.resolve(WEB, "../../docs/verification/u7-run.txt");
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
const ROUTE = `import { currentSeat } from "../../../server/seat";
import { doublePort, notify, releaseHeld }
  from "../../../server/notify-port";
import { theNotifyStore } from "../../../server/notify-store";
export async function POST(req: Request) {
  const seat = await currentSeat();
  if (!seat?.client) return new Response("no", { status: 403 });
  const b = await req.json() as { kind?: string; at: string;
    release?: boolean };
  const port = doublePort();
  const d = { store: theNotifyStore(), port, base: "",
    now: () => new Date(b.at) };
  const out = b.release ? { released: await releaseHeld(d) }
    : await notify(d, { client: seat.client, kind: b.kind as never });
  return Response.json({ out, sent: port.sent.map((s) => s.payload) });
}
`;

/** A browser's push subscription as a real one is made: a P-256 key
 * and a 16-byte secret, so the server's encryption can be checked. */
function fakeSubscription() {
  const e = createECDH("prime256v1"); e.generateKeys();
  return { endpoint: "https://push.invalid/live-run/1",
    keys: { p256dh: e.getPublicKey().toString("base64url"),
      auth: randomBytes(16).toString("base64url") } };
}

async function main() {
  mkdirSync(path.join(DEMO, "trigger"), { recursive: true });
  writeFileSync(path.join(DEMO, "page.tsx"), PAGE);
  writeFileSync(path.join(DEMO, "demo.tsx"), DEMO_CLIENT);
  writeFileSync(path.join(DEMO, "trigger/route.ts"), ROUTE);
  const folder = makeRun();
  const app = await startApp(folder, 3177);
  const browser = await chromium.launch();
  try { await run(browser, app.url); } finally {
    await browser.close(); app.stop();
    rmSync(DEMO, { recursive: true, force: true });
  }
}

async function run(browser: Awaited<ReturnType<typeof chromium.launch>>,
  base: string) {
  const sub = fakeSubscription();
  const ctx = await browser.newContext({ permissions: ["notifications"],
    baseURL: base,
    viewport: { width: 390, height: 844 } });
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
  }, sub);
  await ctx.grantPermissions(["notifications"], { origin: base });
  const page = await ctx.newPage();
  const posts: string[] = [];
  page.on("response", (r: any) => {
    if (r.url().includes("/api/v1/devices/push")
      && r.request().method() === "POST") {
      posts.push(`POST /api/v1/devices/push -> ${r.status()}`);
    }
  });
  page.on("pageerror", (e: Error) =>
    say(`pageerror: ${e.message.slice(0, 300)}`));
  await signInAs(page, base, "owner");
  await page.goto(`${base}/notify-demo`);
  const mf = await (await fetch(`${base}/manifest.webmanifest`)).json();
  say(`manifest: ${mf.name} / start_url ${mf.start_url} / display `
    + `${mf.display} / ${mf.icons.length} icons`);
  const cdp = await ctx.newCDPSession(page);
  let regId = "";
  cdp.on("ServiceWorker.workerRegistrationUpdated", (e: any) => {
    regId = e.registrations?.[0]?.registrationId ?? regId; });
  await cdp.send("ServiceWorker.enable");
  const sw = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.register("/sw.js",
      { scope: "/" });
    await navigator.serviceWorker.ready;
    return r.active?.state ?? "none";
  });
  say(`service worker /sw.js: ${sw} (the PWA is installable: manifest `
    + `plus worker; the install prompt itself is the browser's)`);
  await page.reload();
  const btn = page.locator("[data-notify-optin] button");
  await btn.waitFor({ timeout: 15000 }).catch(async (e: unknown) => {
    const html = await page.locator("main").innerHTML();
    say(`DEBUG ${page.url()} ${html.slice(0, 800)}`);
    throw e;
  });
  say(`opt-in shown, nothing asked yet: "${await btn.innerText()}"`);
  await btn.click();
  await page.waitForSelector('[data-notify-optin="on"]');
  say(`opted in: button now "${await btn.innerText()}"`);
  say(posts.join("; "));
  await check(page, base, cdp, () => regId, sub);
  await ctx.close();
}

type Page = import("playwright").Page;
const trigger = (page: Page, base: string, body: object) =>
  page.evaluate(async ([u, b]: any[]) => (await fetch(u as string, { method:
    "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify(b) })).json(), [`${base}/notify-demo/trigger`, body]);

async function check(page: Page, base: string, cdp: any,
  regId: () => string, sub: ReturnType<typeof fakeSubscription>) {
  const night = await trigger(page, base, { kind: "concepts-ready",
    at: "2026-12-20T23:00:00Z" });
  say(`03:00 Gulf: concepts ready -> ${JSON.stringify(night.out)} `
    + `pushes sent ${night.sent.length} (held for the morning)`);
  const day = await trigger(page, base, { release: true,
    at: "2026-12-21T04:05:00Z" });
  say(`08:05 Gulf: held ones released -> ${JSON.stringify(day.out)}`);
  const payload = day.sent[0];
  say(`payload: ${JSON.stringify(payload)}`);
  const d = webpush.generateRequestDetails(sub, JSON.stringify(payload),
    { vapidDetails: { subject: "https://example.invalid",
      ...webpush.generateVAPIDKeys() } as never });
  say(`encrypted for the made subscription: aes128gcm, `
    + `${(d.body as Buffer).length} bytes, headers `
    + `${Object.keys(d.headers).join(", ")}`);
  const origin = new URL(base).origin;
  const worker = page.context().serviceWorkers()[0]!;
  // watch the worker's own call, without changing the worker
  await worker.evaluate(() => {
    const s = self as any;
    s.__shown = [];
    const o = s.registration.showNotification.bind(s.registration);
    s.registration.showNotification = (t: string, x: any) => {
      s.__shown.push({ title: t, body: x.body, tag: x.tag, lang: x.lang,
        dir: x.dir, url: x.data.url, icon: x.icon });
      return o(t, x).catch(() => undefined);
    };
  });
  await cdp.send("ServiceWorker.deliverPushMessage", { origin,
    registrationId: regId(), data: JSON.stringify(payload) });
  await page.waitForTimeout(800);
  const seen = await worker.evaluate(() => (self as any).__shown);
  say(`sw.js push event reached the worker; it called `
    + `showNotification with: ${JSON.stringify(seen)}`);
  const bell = page.locator("[data-bell]");
  await page.reload();
  await page.waitForFunction(() => document.querySelector("[data-bell]")
    ?.getAttribute("data-bell") !== "0");
  say(`bell unread count: ${await bell.getAttribute("data-bell")}`);
  await bell.locator("button").click();
  say(`bell list: ${(await bell.innerText()).replace(/\s+/g, " ")}`);
  await page.waitForTimeout(300);
  say(`after opening, unread: ${await bell.getAttribute("data-bell")}`);
  say("LIMITS: this sandbox cannot reach a browser vendor's push "
    + "service, so pushManager.subscribe answered with a made "
    + "subscription (a real P-256 key) and the push was delivered to "
    + "the worker through the browser's own test hook; headless "
    + "Chromium shows no desktop banner, so the worker's call to "
    + "showNotification is what was observed. The tap (open the app at "
    + "the link) is proved in tests/notify.test.tsx, in a vm.");
  writeFileSync(OUT, `U7 live run, ${new Date().toISOString()}\n`
    + log.join("\n") + "\n");
}

main().catch((e) => { say(`FAILED: ${e?.stack ?? e}`); process.exit(1); });
