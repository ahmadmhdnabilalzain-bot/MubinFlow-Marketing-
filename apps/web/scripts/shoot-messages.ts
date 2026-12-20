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
import { seedLiveNotice, seedThread } from "../tests/thread-world";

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
  await seedLiveNotice(w);
  const s = w.kit.ports.store, at = new Date().toISOString();
  // an adjustment round told in the chat, and the intake handed over
  const chat = await s.get(CLIENT, "intake-chat", CLIENT);
  if (chat.ok) await s.replace(CLIENT, "intake-chat",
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
      "ops@agency.example" });
  const launch = () => (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox",
    "--disable-dev-shm-usage", "--disable-gpu"] });
  const browser = await launch();
  try {
    log(`run: client ${CLIENT}, job ${w.job}, ${app.url}`);
    log(`delivery sha256 ${seeded.delivery.sha256} (${seeded.delivery
      .bytes} bytes)`);
    log("note: the host's inbox lives in the app process, so the site-live "
      + "notice seeded here cannot cross; it is proved in "
      + "tests/thread-world.test.ts");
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
    await otherClient(browser, app.url, w.job);
  } finally { await browser.close(); app.stop(); }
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
