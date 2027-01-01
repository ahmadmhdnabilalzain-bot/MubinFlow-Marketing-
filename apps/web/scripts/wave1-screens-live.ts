// Live run of the team's queue and the host backup confirmation: the
// local app in Chromium, the real comment reader and publish gate, a
// made-up bakery. Nothing real is called, deployed, posted or mailed.
// Run:  node --import tsx scripts/wave1-screens-live.ts <out-folder>
import { openTeamRow } from "@payroll/contract";
import fs from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import type { Page } from "playwright";
import {
  hostBackupGate, hostBackups,
} from "@payroll/marketing-site-deploy";
import { fileRecords } from "@payroll/marketing-worker-service";
import { fileComment } from "../../../tools/lib/comment-take.mjs";
import { CLIENT } from "../tests/job-world";
import { chromium } from "../tests/e2e/kit";
import { launchWorld } from "./launch-screens-world";

const PORT = 3151, URL_ = `http://localhost:${PORT}`;
const out = path.resolve(process.argv[2] ?? "wave1-screens");
const lines: string[] = [];
const say = (s: string) => {
  lines.push(s); process.stdout.write(`${s}\n`);
};
const SIZES = [["phone", 390, 844], ["computer", 1440, 900]] as const;
const hostFiles = [{ path: "img/oven.jpg", bytes: new Uint8Array(1) },
  { path: "fonts/brand.woff2", bytes: new Uint8Array(1) }];
const gateInput = { host: { client: CLIENT, ref: "ref-demo",
  type: "cpanel" as const, facts: { host: "ref-demo" } },
backup: { files: [], uncopied: hostFiles.map((f) => f.path), notes: [],
  limits: [] },
files: hostFiles };

async function serve() {
  const next = (await import("next")).default;
  const app = next({ dev: true, port: PORT, dir: process.cwd() });
  await app.prepare();
  const handle = app.getRequestHandler();
  const server = createServer((q, r) => { void handle(q, r); });
  await new Promise<void>((ok) => server.listen(PORT, ok));
  return () => { server.close(); void app.close(); };
}

/** The matters: one comment nobody could read (the real reader), one
 * held post as the month's job files it. */
async function fileMatters(folder: string) {
  const records = fileRecords(path.join(folder, "service"));
  await fileComment(records, { client: CLIENT, id: "c7", words:
    "The bread looks too dark", at: "2026-12-20T08:00:00.000Z",
  piece: "p1", order: "DEMO-9", service: "social" });
  // the reader exports more than its types name: loaded by address
  const take = await import(new URL("../../../tools/lib/comment-take.mjs",
    import.meta.url).href);
  const dead = async () => { throw new Error("no answer"); };
  for (let i = 0; i < 3; i++) {
    const [row] = await take.unreadComments(records, CLIENT);
    if (row) await take.takeComment({ records, ask: dead, row });
  }
  await records.put("social-order", `${CLIENT}/DEMO-9`, { pieces: [{
    id: "p1", kind: "post", platform: "instagram", day: "2027-01-02",
    caption: { en: "Fresh bread every morning", ar: "" } }] });
  await openTeamRow(records, `${CLIENT}/DEMO-9/p1`, {
    client: CLIENT, order: "DEMO-9", piece: "p1", kind: "piece-held",
    seat: "account-manager", status: "open",
    at: "2026-12-22T08:00:00.000Z",
    reasons: ["the caption promises a price the brief does not give"] });
}

/** The job's order as a publish that waits for the backup leaves it. */
function waiting(file: string) {
  const refused = hostBackupGate(gateInput);
  if (refused.ok) throw new Error("the gate should refuse");
  say(`publish gate before: ${refused.code}`);
  const o = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify({ ...o,
    hosting: { host: "cpanel", domain: "demo.example" },
    hostAccess: { ref: "ref-demo" }, siteLaunch: { problem: {
      ...refused, step: "site-live" } } }));
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "wave1-"));
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  process.env["MARKETING_OWNER_EMAILS"] = "boss@demo.example";
  const w = await launchWorld();
  await fileMatters(folder);
  waiting(w.file);
  const stop = await serve();
  const browser = await chromium.launch();
  const open = async (session: string, width = 1440, height = 900) => {
    const ctx = await browser.newContext({ deviceScaleFactor: 2,
      viewport: { width, height } });
    await ctx.addCookies([{ name: "mf_session", value: session,
      url: URL_ }]);
    return ctx.newPage();
  };
  const go = async (p: Page, at: string) => {
    const r = await p.goto(`${URL_}${at}`,
      { waitUntil: "networkidle", timeout: 180_000 });
    return r?.status() ?? 0;
  };
  const staff = (who: string) => {
    const s = w.kit.signIn({ key: who, client: null, signer: {
      userId: `operator-${who}@demo.example`, name: "Operator",
      role: "operator" } });
    if (!s.ok) throw new Error(s.message);
    return s.session;
  };
  const amal = await open(staff("amal")), badr = await open(staff("badr"));
  const items = (p: Page) => p.locator("[data-testid=queue-item]");
  const shoot = async (session: string, at: string, name: string) => {
    for (const lang of ["en", "ar"]) {
      for (const [size, width, height] of SIZES) {
        const p = await open(session, width, height);
        const status = await go(p, `${at}${at.includes("?") ? "&" : "?"}`
          + `lang=${lang}`);
        const over = await p.evaluate(() =>
          document.documentElement.scrollWidth - window.innerWidth);
        await p.screenshot({ fullPage: true, type: "jpeg", quality: 60,
          path: path.join(out, `${name}-${lang}-${size}.jpg`) });
        say(`${name} ${lang} ${size}: ${status}, sideways ${over}px`);
        if (name.startsWith("backup")) {
          await p.locator("[data-testid=host-backup]").screenshot({
            type: "jpeg", quality: 60,
            path: path.join(out, `card-${name}-${lang}-${size}.jpg`) });
        }
        await p.context().close();
      }
    }
  };

  await shoot(staff("amal"), "/team/queue", "queue");
  await go(amal, "/team/queue?lang=en");
  await go(badr, "/team/queue?lang=en");
  say(`waiting, oldest first: ${(await items(amal).locator("h2")
    .allInnerTexts()).join(" | ")}`);
  const first = (p: Page) => items(p).first();
  await first(amal).locator("button[value=take]").click();
  await amal.waitForURL(/r=ok/);
  say(`amal took it: ${await first(amal).getAttribute("data-state")}`);
  await first(badr).locator("button[value=take]").click();
  await badr.waitForURL(/e=taken/);
  say(`badr, from a page loaded before: ${await badr
    .locator("[role=alert]").first().innerText()}`);
  await first(amal).locator("textarea").fill("Called and noted it.");
  await first(amal).locator("button[value=done]").click();
  await amal.waitForURL(/r=ok/);
  await go(amal, "/team/queue?view=closed&lang=en");
  say(`closed, history: ${(await amal.locator("[data-testid=history] li")
    .allInnerTexts()).join(" / ")}`);
  await shoot(staff("amal"), "/team/queue?view=closed", "closed");
  await shoot(staff("amal"), "/team/queue/item?id="
    + encodeURIComponent(`${CLIENT}/DEMO-9/p1`), "item");
  await shoot(staff("amal"), "/team/queue?client=nobody", "empty");

  const clientPage = await open(w.owner.session);
  say(`client at /team/queue: ${await go(clientPage, "/team/queue")}`);
  say(`client at an item: ${await go(clientPage, "/team/queue/item?id=x")}`);
  const job = `/client/job/${w.job}`;
  await shoot(w.owner.session, job, "backup-waiting");
  await go(clientPage, `${job}?lang=en`);
  const card = clientPage.locator("[data-testid=host-backup]");
  say(`job page says: ${(await card.innerText()).replace(/\n+/g, " ")}`);
  await card.locator("input[name=made]").check();
  await card.locator("button[type=submit]").click();
  await clientPage.waitForURL(/hb=ok/);
  await clientPage.locator("[data-testid=backup-confirmed]").waitFor();
  const kept = await hostBackups(w.kit.ports.store, gateInput.host);
  say(`kept: ${kept.length} confirmation by ${kept[0]?.by.kind} of `
    + `${kept[0]?.files.join(", ")}`);
  say(`publish gate with it: ${hostBackupGate({ ...gateInput,
    hostBackups: kept }).ok ? "passes" : "refuses"}`);
  await shoot(w.owner.session, job, "backup-confirmed");
  await go(amal, "/team/queue?lang=en");
  say(`on the team queue now: ${(await items(amal).locator("h2")
    .allInnerTexts()).join(" | ")}`);
  await browser.close();
  stop();
  fs.writeFileSync(path.join(out, "run.txt"), `${lines.join("\n")}\n`);
  process.exit(0);
}

void main().catch((e) => { console.error(e); process.exit(1); });
