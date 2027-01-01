// Live run of the team's queue and the owner's records screen: the real
// job code writes the matters, the host's step tells the team, the local
// app shows both in Chromium. Nothing real is called or sent.
// Run: node --import tsx scripts/wave1-launch-team-live.ts <out-folder>
import { openTeamRow } from "@payroll/contract";
import fs from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { tellTeam } from "../../../packages/host-prod/src/team-notice";
import { noteStepTime } from
  "../../../packages/worker-service/src/order-timing";
import { scheduleOrderJobs } from
  "../../../packages/worker-service/src/schedule-order";
import { triage } from "../../../packages/worker-service/src/triage";
import { fileRecords } from "@payroll/marketing-worker-service";
import { chromium } from "../tests/e2e/kit";
import { jobWorld } from "../tests/job-world";

const PORT = 3159, URL_ = `http://localhost:${PORT}`;
const out = path.resolve(process.argv[2] ?? "wave1-team");
const say = (s: string) => process.stdout.write(`${s}\n`);
const AT = new Date().toISOString();

async function serve() {
  const next = (await import("next")).default;
  const app = next({ dev: true, port: PORT, dir: process.cwd() });
  await app.prepare();
  const handle = app.getRequestHandler();
  const server = createServer((q, r) => { void handle(q, r); });
  await new Promise<void>((ok) => server.listen(PORT, ok));
  return () => { server.close(); void app.close(); };
}

/** The matters as the jobs themselves file them. */
async function jobs(folder: string) {
  const records = fileRecords(path.join(folder, "service"));
  const e = { records, settings: {}, ports: {},
    host: { ports: { clock: { now: () => AT } } } } as never;
  await records.put("client-message", "demo-cafe/delay/read-day/d1", {});
  await noteStepTime(e, "demo-cafe", "DEMO-1", "website-build", 100_000,
    AT);
  await triage(e, "demo-cafe", { job: "read-day", slot: "d1",
    lastError: "the reader did not answer" } as never, AT);
  await scheduleOrderJobs(e, { orders: async () => ["DEMO-2"],
    config: async () => { throw new Error("order.json cannot be read"); },
  } as never, "demo-cafe", AT).catch((x) => say(`job: ${x.message}`));
  // what the owner's screen reads, each as its writer files it
  await records.put("heartbeat", "runner-1", { owner: "runner-1",
    at: "2026-12-20T08:00:00.000Z", state: "working", aliveFor: 60 });
  await records.put("client-status", "demo-cafe", { client: "demo-cafe",
    at: AT, state: "waiting", why: "all 8 steps are in use" });
  await records.put("order-close", "demo-cafe/DEMO-3", { at: AT,
    client: "demo-cafe", order: "DEMO-3",
    reason: "30 days without the client after payment" });
  await records.put("social-capacity", "demo-cafe/DEMO-4", { at: AT,
    why: "the month cannot be made in 24 hours", firstDay: "2027-01-05" });
  const id = "11111111-2222-4333-8444-555555555555";
  await records.put("lesson", `demo-cafe/${id}`, { id,
    client: "demo-cafe", scope: "client", roles: ["social-media-manager"],
    artifacts: ["content-calendar"], trigger: "retro", ground: "taste",
    rule: "Do keep captions short.", evidence: "two month reports",
    status: "approved", proposedBy: "marketing-analyst", createdAt: AT,
    hits: 0, repeats: 0, held: 0 });
  await records.put("lesson-retire-due", `demo-cafe/${id}`, { id,
    why: "no gain in two months" });
  return records;
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "wave1-team-"));
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  process.env["MARKETING_OWNER_EMAILS"] = "boss@demo.example";
  process.env["MARKETING_BASE_PATH"] = "";
  const w = await jobWorld();
  const records = await jobs(folder);
  // a website that failed to launch three times, on the queue
  process.env["MARKETING_ORDERS_DIR"] = folder;
  fs.mkdirSync(path.join(folder, "demo-cafe"));
  const order = path.join(folder, "demo-cafe", "order.json");
  fs.writeFileSync(order, JSON.stringify({ jobNumber: "DEMO-5",
    siteLaunch: { failed: { n: 3 } } }));
  const held = "demo-cafe/DEMO-5/launch";
  await openTeamRow(records, held, { client: "demo-cafe",
    order: "DEMO-5", seat: "account-manager", kind: "launch-stuck",
    status: "open", at: AT,
    reasons: ["your host does not follow the rewrite rules we need"] });
  const sent: string[] = [];
  const notify = { put: async (c: string, n: { refersTo: string[] }) => {
    sent.push(`${c} ${n.refersTo.join(" ")}`);
    return { ok: true };
  } } as never;
  say(`told now: ${await tellTeam(records, notify, AT)}; told again: ${
    await tellTeam(records, notify, AT)}`);
  say(`notices: ${sent.join(" | ")}`);
  const stop = await serve();
  const browser = await chromium.launch();
  const s = w.kit.signIn({ key: "wave1-boss", client: null, signer: {
    userId: "owner-dashboard-boss@demo.example", name: "Boss",
    role: "operator" } });
  if (!s.ok) throw new Error(s.message);
  const open = async (width: number, height: number) => {
    const ctx = await browser.newContext({ deviceScaleFactor: 2,
      viewport: { width, height } });
    await ctx.addCookies([{ name: "mf_session", value: s.session,
      url: URL_ }]);
    return ctx.newPage();
  };
  for (const [at, name] of [["/team/queue", "queue"],
    ["/owner/health", "owner"],
    ["/decide/lessons", "decide"]] as const) {
    for (const lang of ["en", "ar"]) {
      for (const [size, width, height] of
        [["phone", 390, 844], ["computer", 1440, 900]] as const) {
        const p = await open(width, height);
        const r = await p.goto(`${URL_}${at}?lang=${lang}`,
          { waitUntil: "networkidle", timeout: 240_000 });
        const over = await p.evaluate(() =>
          document.documentElement.scrollWidth - window.innerWidth);
        await p.screenshot({ fullPage: true, type: "jpeg", quality: 60,
          path: path.join(out, `${name}-${lang}-${size}.jpg`) });
        say(`screen ${name} ${lang} ${size}: ${r?.status()}, sideways `
          + `${over}px`);
        await p.context().close();
      }
    }
  }
  const p = await open(1440, 900);
  await p.goto(`${URL_}/team/queue?lang=en`, { waitUntil: "networkidle" });
  say(`queue: ${(await p.locator("[data-testid=queue-item] h2")
    .allInnerTexts()).join(" | ")}`);
  await p.goto(`${URL_}/owner/health?lang=en`,
    { waitUntil: "networkidle" });
  for (const id of ["process", "clients", "closed", "moved", "lessons"]) {
    say(`owner ${id}: ${(await p.locator(`[data-testid=notes-${id}] p`)
      .allInnerTexts()).join(" | ")}`);
  }
  await p.goto(`${URL_}/decide/lessons?lang=en`,
    { waitUntil: "networkidle" });
  await p.locator("[data-testid=retire-lessons] button").click();
  await p.waitForURL(/r=ok/, { timeout: 120_000 });
  say("owner retired it at the desk: saved");
  const item = `${URL_}/team/queue/item?id=${encodeURIComponent(held)}`;
  for (const lang of ["en", "ar"]) {
    const q = await open(390, 844);
    await q.goto(`${item}&lang=${lang}`, { waitUntil: "networkidle",
      timeout: 240_000 });
    await q.screenshot({ fullPage: true, type: "jpeg", quality: 60,
      path: path.join(out, `retry-${lang}-phone.jpg`) });
    await q.context().close();
  }
  await p.goto(`${item}&lang=en`, { waitUntil: "networkidle" });
  await p.locator("[data-testid=retry-launch] button").click();
  await p.waitForURL(/r=ok/, { timeout: 120_000 });
  say(`team let a held launch try again: count cleared: ${!JSON.parse(
    fs.readFileSync(order, "utf8")).siteLaunch.failed}; button left: ${
    await p.locator("[data-testid=retry-launch]").count()}`);
  await browser.close();
  stop();
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
