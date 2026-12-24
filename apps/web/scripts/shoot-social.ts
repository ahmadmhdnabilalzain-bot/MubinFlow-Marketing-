// The live run of the client's side of a social content order (LEDGER
// 4kg, 4re, 4ry): the job runs here with the real copywriter and
// creative director (a model) and real pictures (Nano Banana 3 on
// fal); the web application and a real browser are the client, in
// another process, on the same folder. Stripe is a signed test event
// through the real verify path. Run:
//   NODE_USE_ENV_PROXY=1 MARKETING_CHAT_MODEL=claude-sonnet-5-6 \
//     npx tsx scripts/shoot-social.ts <screens-folder> | tee <log>
import { paymentRecord } from "@payroll/marketing-signup";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "./../tests/job-world";
import {
  confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
  recordsPorts, socialTick,
} from "../src/server/social-test-kit";

const req = createRequire(import.meta.url);
const tools = (f: string) => path.resolve(import.meta.dirname,
  "../../../tools", f);
const log = (s: string) => console.log(s);
const ORDER = "o1", SECRET = "whsec_test_secret";

async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  fs.mkdirSync(out, { recursive: true });
  const w = await jobWorld();
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  process.env["MARKETING_ZIPS_DIR"] = path.join(folder, "zips");
  process.env["MF_JOBS_ROOT"] = path.join(folder, "jobs");
  await w.kit.close();
  const rec = fileRecords(path.join(folder, "service"));
  const { socialOrderWiring } = await import(tools(
    "lib/social-order-wiring.mjs"));
  const { confirmPayment, fakeEvent } = await import(
    tools("lib/social-order-pay.mjs"));
  const brief = { business: "Kestrel Bakery", sector: "bakery, Dubai",
    goals: "more orders through WhatsApp before 3 pm",
    tone: "warm and local" };
  const wired = await socialOrderWiring({ records: rec, model:
    process.env["MARKETING_CHAT_MODEL"] ?? "claude-sonnet-5-6", base: folder,
  jobsRoot: process.env["MF_JOBS_ROOT"] });
  const ports = wired.ports, agents = wired.agents;
  let now = Date.now();
  const tick = socialTick(rec, ports, CLIENT);
  const step = async (what: string) => {
    now += 60_000;
    log(`[+${Math.round((now - T0) / 3_600_000)}h] ${what}`);
    await tick(new Date(now).toISOString());
  };
  const T0 = now;
  await openSocialOrder(rec, { client: CLIENT, order: ORDER,
    business: brief.business, count: 3, regulated: false });
  await step("tick: brief not confirmed, nothing made");
  await confirmSocialBrief(rec, CLIENT, ORDER, { ...brief, days: [] });
  await step("brief confirmed; tick: payment asked, nothing made");
  const e = fakeEvent({ client: CLIENT, order: ORDER, amount: 90000,
    secret: SECRET, nowMs: now, id: "live" });
  const ok = confirmPayment({ ...e, secret: SECRET, nowMs: now,
    expect: { client: CLIENT, order: ORDER } });
  log(`signed Stripe test event: ${ok.ok ? "verified" : "refused"}`);
  if (!ok.ok) throw new Error(ok.why);
  await markSocialPaid(rec, CLIENT, ORDER, paymentRecord(ORDER,
    { id: ok.event.id, amountFils: ok.event.amount },
    new Date(now).toISOString()));
  const t1 = Date.now();
  await step("paid; tick makes the first set with the real agents");
  log(`first set ready ${Math.round((Date.now() - t1) / 1000)} s after `
    + "the payment was seen (real model and pictures)");
  const mine = await rec.list<{ client: string; kind: string; en: string }>(
    "client-message");
  log(`messages queued: ${mine.map((m) => m.key).join(", ")}`);
  const app = await startApp(folder, 3143, { MARKETING_SIGNUP: "scripted",
    MARKETING_SERVICE_FOLDER: folder, MARKETING_ZIPS_DIR:
      process.env["MARKETING_ZIPS_DIR"] });
  const launch = () => (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox",
    "--disable-dev-shm-usage", "--disable-gpu"] });
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 360,
      height: 780 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(120_000);
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/client/chat`, { waitUntil: "networkidle" });
    log(`thread: ${await p.locator("[data-kind=piece]").count()} post `
      + `previews, unread "${await p.textContent("[data-testid=unread]")}"`);
    await p.screenshot({ path: path.join(out, "social-thread-phone-en.png"),
      fullPage: true });
    await p.goto(`${app.url}/client/chat?piece=${ORDER}/p1`,
      { waitUntil: "networkidle" });
    await p.waitForSelector("[data-testid=piece-review]");
    await p.screenshot({ path: path.join(out, "social-piece-phone-en.png"),
      fullPage: true });
    await p.goto(`${app.url}/client/chat?piece=${ORDER}/p1&lang=ar`,
      { waitUntil: "networkidle" });
    await p.screenshot({ path: path.join(out, "social-piece-phone-ar.png"),
      fullPage: true });
    await p.click("[data-testid=approve-piece]");
    await p.waitForURL(/[?&](r|e)=/);
    log("client approved p1 in the browser");
    await p.goto(`${app.url}/client/chat?piece=${ORDER}/p2`,
      { waitUntil: "networkidle" });
    await p.fill("#change", "Make the light warmer and more golden.");
    await p.click("[data-testid=change-piece]");
    await p.waitForURL(/[?&](r|e)=/);
    log("client asked one change to p2 in the browser");
    now += 60_000;
    await step("tick: p1 approved, p2 changed by the real writer");
    await p.goto(`${app.url}/client/chat?piece=${ORDER}/p2`,
      { waitUntil: "networkidle" });
    log(`p2 now: ${(await p.textContent("[data-testid=piece-review]"))
      ?.replace(/\s+/g, " ").slice(0, 300)}`);
    await p.click("[data-testid=approve-piece]");
    await p.waitForURL(/[?&](r|e)=/);
    log("client approved the changed p2");
    now += 60_000;
    await step("tick");
    now += 25 * 3_600_000;
    await step("tick +25h: p3 reminder");
    now += 26 * 3_600_000;
    await step("tick +51h: p3 approved by silence, package delivered");
    await p.goto(`${app.url}/client/chat`, { waitUntil: "networkidle" });
    await p.screenshot({ path: path.join(out, "social-done-phone-en.png"),
      fullPage: true });
    await p.goto(`${app.url}/client/chat?lang=ar`,
      { waitUntil: "networkidle" });
    await p.screenshot({ path: path.join(out, "social-done-phone-ar.png"),
      fullPage: true });
    const [dl] = await Promise.all([p.waitForEvent("download"),
      p.click("[data-testid=download]")]);
    const file = await dl.path();
    log(`owner downloaded ${dl.suggestedFilename()} (${
      fs.statSync(file).size} bytes)`);
    const other = await browser.newContext();
    const r = await other.request.get(`${app.url}/client/messages/`
      + `download/${ORDER}/1`, { maxRedirects: 0 });
    log(`not signed in: download -> ${r.status()}`);
    await other.close();
    const st = await rec.get<{ pieces: { id: string; status: string;
      approvedBy?: string }[]; done?: boolean }>("social-order",
      `${CLIENT}/${ORDER}`);
    log(`FINAL ${st?.pieces.map((x) => `${x.id}:${x.status}/${
      x.approvedBy}`).join(" ")} done=${st?.done}`);
    log(`model cost: ${(agents.stats.costMicros / 1e6).toFixed(3)} USD in `
      + `${agents.stats.calls} calls`);
    const { traceFaults } = await import(tools(
      "lib/order-consistency.mjs"));
    const { readUsage } = await import(tools("lib/usage.mjs"));
    const jdir = path.join(process.env["MF_JOBS_ROOT"] as string,
      "internal", `INT-social-${ORDER}`);
    const calls = readUsage(jdir).filter((l: { provider: string }) =>
      l.provider === "anthropic");
    log(`door trace: ${calls.length} model calls; each carried rules `
      + `version ${[...new Set(calls.map((c: { rules?: { version: string };
      }) => c.rules?.version))].join(",")} and brief ${[...new Set(
      calls.map((c: { brief?: { sha256?: string } }) => c.brief?.sha256
        ?.slice(0, 12)))].join(",")}`);
    const faults = traceFaults(jdir, [], undefined);
    log(`order-consistency faults: ${faults.length}${faults.length
      ? ` ${JSON.stringify(faults)}` : ""}`);
  } finally { await browser.close(); app.stop(); }
}
void req;
main().catch((e) => { console.error(e); process.exit(1); });
