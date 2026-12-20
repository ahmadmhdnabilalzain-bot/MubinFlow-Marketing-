// LIVE RUN 2 of the support page (LEDGER 4rm, 4rt, 4qp): the real app,
// a visitor's entry in Arabic and a client's in English, the copy for
// the management address queued (a placeholder address), then the
// seats answering with the real drafter. Output:
// docs/verification/w-s-run2.txt.   npx tsx scripts/support-live-run2.ts
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";

const WEB = path.resolve(import.meta.dirname, "..");
const OUT = path.resolve(WEB, "../../docs/verification/w-s-run2.txt");
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const FORWARD = "forward@placeholder.example";

const w = await jobWorld();
const folder = process.env["MARKETING_RUN_FOLDER"]!;
await w.kit.close();
say(`run folder seeded; client ${CLIENT}; SUPPORT_FORWARD_TO=${FORWARD}`);
const app = await startApp(folder, 3419, { SUPPORT_FORWARD_TO: FORWARD });
const browser = await chromium.launch();
type P = import("playwright").Page;
async function send(page: P, f: { topic: string; email?: string;
  message: string; order?: string }) {
  await page.selectOption("select[name=topic]", f.topic);
  if (f.email) await page.fill("input[name=email]", f.email);
  if (f.order) await page.selectOption("select[name=order]", f.order);
  await page.fill("textarea[name=message]", f.message);
  await page.click("form[data-testid=support-form] button[type=submit]");
  await page.waitForSelector("[data-testid=sent]", { timeout: 60_000 });
}
try {
  const a = await browser.newContext();
  const pa = await a.newPage();
  await pa.goto(`${app.url}/support?lang=ar`);
  await send(pa, { topic: "delivery", email: "zaid@placeholder.example",
    message: "لم أتمكن من فتح الملف المضغوط.\nأرجو المساعدة." });
  say("visitor (Arabic) sent a delivery entry");
  const b = await browser.newContext();
  const pb = await b.newPage();
  await signInAs(pb, app.url, "owner");
  await pb.goto(`${app.url}/support?lang=en`);
  await send(pb, { topic: "payment", order: w.orderId,
    message: "I would like a refund because I changed my mind." });
  say("signed-in owner (English) sent a payment entry");
} finally { await browser.close(); app.stop(); }

const env = { ...process.env, NODE_OPTIONS: "--import tsx",
  MARKETING_RUN_FOLDER: folder,
  MF_JOBS_ROOT: mkdtempSync(path.join(tmpdir(), "support-jobs-")),
  SUPPORT_FORWARD_TO: FORWARD };
const sh = (script: string, args: string[]) => spawnSync("npx",
  ["tsx", script, ...args], { cwd: WEB, encoding: "utf8", env });
say("\n== filed entries ==");
const r1 = sh("scripts/support-read.ts", [CLIENT, "operator-own"]);
say(r1.status === 0 ? r1.stdout.trimEnd() : r1.stderr);
say("\n== the seats answer (Sonnet, through the usage gateway) ==");
const r2 = sh("scripts/support-answer-run.ts", [CLIENT, "operator-own"]);
say(r2.status === 0 ? r2.stdout.trimEnd() : r2.stderr);
writeFileSync(OUT, log.join("\n") + "\n");
process.exit(0);
