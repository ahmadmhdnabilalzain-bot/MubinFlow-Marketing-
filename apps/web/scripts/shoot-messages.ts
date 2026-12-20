// The live run of the message centre (LEDGER 4kg): a made-up bakery
// with an intake chat, a zip delivery, a 30-day reminder, a site-live
// notice and an adjustment round, read in a real browser at phone and
// desktop width in both languages; the zip fetched as that client and
// as another client. Run:
//   npx tsx scripts/shoot-messages.ts <screens-folder> | tee <log>
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
// @ts-expect-error plain module of the repo's own judge
import { collectInPage } from "../../../tools/app-judge/collect.mjs";
// @ts-expect-error plain module of the repo's own judge
import { judgePage, summarise } from "../../../tools/app-judge/checks.mjs";
import { CLIENT, jobWorld } from "../tests/job-world";
import { seedSiteLive, seedThread } from "../tests/thread-world";

const OTHER = "boss@olive.example";
const log = (s: string) => console.log(s);

async function emailIn(p: import("playwright").Page, base: string,
  email: string) {
  await p.goto(`${base}/sign-in`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button[type=submit]");
  await p.waitForSelector("[data-testid=scripted-code]");
  const code = /\d{6,8}/.exec(await p.textContent(
    "[data-testid=scripted-code]") ?? "")?.[0] ?? "";
  await p.fill("#code", code);
  await p.click("form:has(#code) button[type=submit]");
  await p.waitForLoadState("networkidle");
}

async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  mkdirSync(out, { recursive: true });
  const w = await jobWorld();
  const seeded = await seedThread(w, { build: true });
  const site = await seedSiteLive(w, seeded.later);
  log(`scheduler: ${JSON.stringify(site.clients[0]?.live)}`);
  const s = w.kit.ports.store, at = new Date().toISOString();
  // an adjustment round told in the chat, and the intake handed over
  const scenario = process.env["SCENARIO"] ?? "full";
  const chat = await s.get(CLIENT, "intake-chat", CLIENT);
  if (chat.ok && scenario !== "intake") await s.replace(CLIENT, "intake-chat",
    { ...chat.record, status: "handed-over" }, chat.version);
  await s.create("operator-own", "client-number", { client: "operator-own",
    n: 13, owner: "olive-cafe", at });
  await s.create("olive-cafe", "client-file", { client: "olive-cafe",
    number: "C-0013", strict: true, createdAt: at });
  await s.create("olive-cafe", "signup-account", { client: "olive-cafe",
    business: "Olive Cafe", email: OTHER, mobile: "+971500000002",
    createdAt: at });
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  await w.kit.close();
  const app = await startApp(folder, 3142, { MARKETING_SIGNUP: "scripted",
    MARKETING_AUTH: "scripted", MARKETING_OPERATOR_EMAILS:
      "ops@agency.example", ...(process.env["MARKETING_CHAT_MODEL"]
      ? { MARKETING_CHAT_MODEL: process.env["MARKETING_CHAT_MODEL"] }
      : {}) });
  const launch = () => (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox",
    "--disable-dev-shm-usage", "--disable-gpu"] });
  const browser = await launch();
  try {
    log(`run: client ${CLIENT}, job ${w.job}, ${app.url}`);
    log(`delivery sha256 ${seeded.delivery.sha256} (${seeded.delivery
      .bytes} bytes)`);
    if (scenario !== "full") {
      await liveReply(browser, app.url, scenario, out);
      return;
    }
    for (const lang of ["en", "ar"] as const) {
      for (const [name, width, height] of [["phone", 360, 780],
        ["desktop", 1280, 900]] as const) {
        const ctx = await browser.newContext({ viewport: { width, height },
          deviceScaleFactor: 2 });
        const p = await ctx.newPage();
        await signInAs(p, app.url, "owner");
        await p.goto(`${app.url}/client/chat?lang=${lang}`,
          { waitUntil: "networkidle", timeout: 120_000 });
        await p.waitForSelector("[data-testid=thread]");
        const unread = await p.locator("[data-testid=unread]").count()
          ? await p.textContent("[data-testid=unread]") : "none";
        const kinds = await p.locator("[data-testid=thread-entry]")
          .evaluateAll((l: Element[]) => l.map((e) =>
            e.getAttribute("data-kind")));
        const dir = await p.evaluate(() => document.documentElement.dir);
        log(`${lang} ${name}: dir=${dir} unread="${unread?.trim()}" `
          + `entries=${kinds.join(",")}`);
        if (lang === "en" && name === "phone") await p.screenshot({
          path: path.join(out, "messages-phone-en-new.png"),
          fullPage: true });
        await p.reload({ waitUntil: "networkidle" });
        const again = await p.locator("[data-testid=unread]").count();
        log(`${lang} ${name}: after opening, unread badges = ${again}`);
        await p.screenshot({ path: path.join(out,
          `messages-${name}-${lang}.png`), fullPage: true });
        const d = await p.evaluate(collectInPage);
        const f = judgePage(d, { phone: name === "phone",
          arabic: lang === "ar", cls: 0, lcp: 0 }) as { level: string;
          msg?: string; what?: string }[];
        log(`app-judge checks ${lang} ${name}: ${JSON.stringify(
          summarise(f))}${f.length ? " " + JSON.stringify(f).slice(0, 600)
          : ""}`);
        if (lang === "en" && name === "phone") await ownerZip(p, app.url,
          seeded.delivery.sha256, w.job);
        await ctx.close();
      }
    }
    await bearerZip(app.url, w.job, seeded.delivery.sha256);
    await otherClient(browser, app.url, w.job);
  } finally { await browser.close(); app.stop(); }
}

/** A reply from the browser reaches the real agent; its answer is in
 * the thread when the page comes back. */
async function liveReply(browser: Awaited<ReturnType<
  typeof chromium.launch>>, base: string, scenario: string, out: string) {
  const ctx = await browser.newContext({ viewport: { width: 360,
    height: 780 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.setDefaultTimeout(290_000);
  await signInAs(p, base, "owner");
  await p.goto(`${base}/client/chat`, { waitUntil: "networkidle" });
  const count = () => p.locator("[data-testid=thread-entry][data-kind="
    + `${scenario}]`).count();
  const before = await count();
  const words = scenario === "intake"
    ? "We sell sourdough and cakes, and want orders by WhatsApp."
    : "Please make the phone number in the header larger.";
  await p.fill("[data-testid=reply] textarea[name=text]", words);
  await p.click("[data-testid=reply] form button[type=submit]");
  await p.waitForURL(/[?&](r|e)=/, { timeout: 290_000 });
  await p.waitForLoadState("networkidle");
  const notice = await p.locator("[role=alert], [role=status]")
    .allTextContents();
  const after = await count();
  const last = await p.locator("[data-testid=thread-entry][data-kind="
    + `${scenario}]`).last().innerText();
  log(`${scenario} reply sent: "${words}"`);
  log(`${scenario} entries ${before} -> ${after}; page notice: `
    + JSON.stringify(notice.map((n: string) => n.trim().slice(0, 160))));
  log(`${scenario} last entry: ${last.replace(/\s+/g, " ").slice(0, 400)}`);
  await p.screenshot({ path: path.join(out, `reply-${scenario}-phone-en.png`),
    fullPage: true });
  await p.goto(`${base}/client/chat?lang=ar`, { waitUntil: "networkidle" });
  await p.screenshot({ path: path.join(out, `reply-${scenario}-phone-ar.png`),
    fullPage: true });
  await ctx.close();
}

/** The mobile app's way: tokens by e-mailed code, then the zip with
 * the bearer token alone (no cookie). */
async function bearerZip(base: string, job: string, sha: string) {
  const post = async (p: string, b: unknown) => (await fetch(
    `${base}/api/v1${p}`, { method: "POST", headers: {
      "content-type": "application/json" }, body: JSON.stringify(b) }))
    .json() as Promise<Record<string, string>>;
  const tokenFor = async (email: string) => {
    const c = await post("/auth/code", { email });
    const t = await post("/auth/token", { email, device: "phone",
      code: c["devCode"] ?? "" });
    return t["accessToken"] ?? "";
  };
  const get = (t: string) => fetch(`${base}/client/messages/download/`
    + `${job}/1`, { headers: t ? { authorization: `Bearer ${t}` } : {} });
  const r = await get(await tokenFor("owner@kestrel.example"));
  const got = createHash("sha256").update(Buffer.from(
    await r.arrayBuffer())).digest("hex");
  log(`bearer (owner, no cookie): GET download -> ${r.status} sha256 `
    + `${got === sha ? "matches" : "DIFFERS"} the delivery record`);
  const o = await get(await tokenFor(OTHER));
  log(`bearer (other client): GET download -> ${o.status}`);
  log(`bearer (none): GET download -> ${(await get("")).status}`);
  const feed = await fetch(`${base}/api/v1/messages`, { headers: {
    authorization: `Bearer ${await tokenFor("owner@kestrel.example")}` } });
  const j = await feed.json() as { entries: { kind: string }[];
    unread: number };
  log(`bearer GET /messages -> ${feed.status}, ${j.entries.length} `
    + `entries (${[...new Set(j.entries.map((e) => e.kind))].join(",")})`);
}

async function ownerZip(p: import("playwright").Page, base: string,
  sha: string, job: string) {
  const [dl] = await Promise.all([p.waitForEvent("download"),
    p.click("[data-testid=download]")]);
  const path = await dl.path();
  const { readFileSync } = await import("node:fs");
  const got = createHash("sha256").update(readFileSync(path)).digest("hex");
  log(`owner: clicked Download -> ${dl.suggestedFilename()}, sha256 `
    + `${got === sha ? "matches" : "DIFFERS"} the delivery record`);
  const r = await p.request.get(`${base}/client/messages/download/${job}/1`);
  log(`owner: GET download -> ${r.status()} ${r.headers()["content-type"]}`);
}

async function otherClient(browser: Awaited<ReturnType<typeof chromium.launch>>,
  base: string, job: string) {
  const url = `${base}/client/messages/download/${job}/1`;
  const anon = await browser.newContext();
  const a = await anon.request.get(url, { maxRedirects: 0 });
  log(`not signed in: GET download -> ${a.status()}`);
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await emailIn(p, base, OTHER);
  const r = await p.request.get(url);
  log(`other client (olive-cafe) signed in: GET ${job} v1 -> ${r.status()}`
    + ` (${(await r.body()).length} bytes)`);
  await p.goto(`${base}/client/chat`, { waitUntil: "networkidle" });
  log(`other client's thread entries: ${await p.locator(
    "[data-testid=thread-entry]").count()}`);
  await ctx.close(); await anon.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
