// LIVE RUN of the owner's desk /decide/support (LEDGER 4td, 4ra, 4kg):
// the real app on a seeded host folder; three made-up refund and price
// cases filed by the last seat; the owner (a test address, never a real
// one) signs in by the e-mailed code, follows the plain link from
// /owner/support, and approves one, declines one and replies to one.
// A stranger meets a 404. Screenshots: lab/w-s11-decide/. Output:
// docs/verification/w-s11-decide-run.txt.
//   tsx scripts/decide-live-run.ts
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  marketingAnswerSupport, marketingFileSupport,
} from "@payroll/marketing/marketing";
import { chromium, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";

const WEB = path.resolve(import.meta.dirname, "..");
const ROOT = path.resolve(WEB, "../..");
const SHOTS = path.join(ROOT, "lab/w-s11-decide");
const OWNER = "boss@example.test", PORT = 3421;
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };

const w = await jobWorld();
const folder = process.env["MARKETING_RUN_FOLDER"]!;
const env = { store: w.kit.ports.store, fallbackClient: "operator-own",
  now: () => new Date().toISOString() };
const cases = [
  { topic: "payment" as const, message: "I changed my mind. Refund me." },
  { topic: "payment" as const, message: "Can you cut the price by half?" },
  { topic: "other" as const, message: "Please make an exception: I need "
    + "a third set of concepts." }];
for (const c of cases) {
  await marketingFileSupport({ ...env, limit: { hit: async () => 0 } }, {
    client: CLIENT, email: "owner@kestrel.example", lang: "en",
    visitor: "v-1", ...c });
}
// the stand-in seats cannot settle money or an exception
const r = await marketingAnswerSupport(env, async (a) => ({ ok: true,
  en: `Thank you for writing about ${a.topic}; I have what I need.`,
  ar: "شكرًا لتواصلك؛ لدي ما أحتاجه.", settled: false }));
say(`seats: ${JSON.stringify(r)}`);
await w.kit.close();
mkdirSync(SHOTS, { recursive: true });

const app = await startApp(folder, PORT, { MARKETING_AUTH: "scripted",
  MARKETING_OWNER_EMAILS: OWNER, APP_ORIGIN: `http://localhost:${PORT}` });
const browser = await chromium.launch();
type P = import("playwright").Page;
const shot = (p: P, n: string) => p.screenshot({ path: path.join(SHOTS,
  `${n}.png`), fullPage: true });
try {
  say(`stranger: GET /decide/support -> ${(await fetch(
    `${app.url}/decide/support`)).status}`);
  const ctx = await browser.newContext({ viewport: { width: 1280,
    height: 900 } });
  ctx.setDefaultTimeout(90_000);
  const p = await ctx.newPage();
  await p.goto(`${app.url}/sign-in`);
  await p.fill("#email", OWNER);
  await p.click("form:has(#email) button");
  await p.waitForSelector("[data-testid=code-sent]");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button");
  await p.waitForLoadState("networkidle");
  await p.goto(`${app.url}/owner/support`);
  say("dashboard link: " + await p.locator("[data-testid=decide-link]")
    .innerText());
  await p.click("[data-testid=decide-link]");
  await p.waitForSelector("[data-testid=decide]");
  say(`landed on ${new URL(p.url()).pathname}`);
  await shot(p, "desk-open-desktop");
  const forms = () => p.locator("form:has([data-testid=word])");
  say(`open decisions: ${await forms().count()}`);
  // a wrong word first: nothing is sent
  await forms().first().locator("[data-testid=word]").fill("banana");
  await forms().first().locator("[data-testid=decide-send]").click();
  await p.waitForURL(/[?]e=wrong-word/);
  say("wrong word -> " + (await p.innerText("[role=alert]")).trim());
  await shot(p, "wrong-word-desktop");
  const act = async (word: string, en = "", ar = "") => {
    const before = await forms().count();
    const f = forms().first();
    await f.locator("[data-testid=word]").fill(word);
    if (en) await f.locator("textarea[name=en]").fill(en);
    if (ar) await f.locator("textarea[name=ar]").fill(ar);
    await f.locator("[data-testid=decide-send]").click();
    // the page is answered when one form fewer is open
    await p.waitForFunction((n: number) => document.querySelectorAll(
      "form:has([data-testid=word])").length === n, before - 1);
    say(`${word}: sent; open decisions ${before} -> ${await forms()
      .count()}`);
  };
  await act("approve");
  await shot(p, "approved-desktop");
  await act("decline");
  await act("reply", "We can offer a credit instead.",
    "يمكننا تقديم رصيد بدلًا من ذلك.");
  await shot(p, "all-answered-desktop");
  say(`open decisions now: ${await forms().count()}`);
  for (const lang of ["ar", "en"]) {
    for (const [n, vw] of [["phone", 390], ["desktop", 1280]] as const) {
      await p.setViewportSize({ width: vw, height: 900 });
      await p.goto(`${app.url}/decide/support?lang=${lang}`);
      await p.waitForSelector("[data-testid=decide]");
      await shot(p, `desk-${n}-${lang}`);
    }
  }
} finally { await browser.close(); app.stop(); }

const read = spawnSync("npx", ["tsx", "scripts/decide-read.ts", CLIENT],
  { cwd: WEB, encoding: "utf8", env: { ...process.env, NODE_OPTIONS:
    "--import tsx", MARKETING_RUN_FOLDER: folder } });
say("\n== filed (read back from the host) ==");
say(read.status === 0 ? read.stdout.trimEnd() : read.stderr);
writeFileSync(path.join(ROOT, "docs/verification/w-s11-decide-run.txt"),
  log.join("\n") + "\n");
process.exit(0);
