// LIVE RUN of the support page (LEDGER 4rm, 4kg): the real app on a
// seeded run folder, a headless Chromium, the form sent signed in and
// signed out, then the filed records read back from the host with the
// seat each went to. Screenshots go to lab/w-s-support/. Output:
// docs/verification/w-s-run.txt.   npx tsx scripts/support-live-run.ts
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";

const WEB = path.resolve(import.meta.dirname, "..");
const OUT = path.resolve(WEB, "../../docs/verification/w-s-run.txt");
const SHOTS = path.resolve(WEB, "../../lab/w-s-support");
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const PORT = 3417;
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 900 } };

const w = await jobWorld();
const folder = process.env["MARKETING_RUN_FOLDER"]!;
await w.kit.close();
say(`run folder seeded; client ${CLIENT}, order ${w.orderId}`);
const app = await startApp(folder, PORT);
mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();

async function send(page: import("playwright").Page, f: {
  topic: string; email?: string; order?: string; message: string }) {
  await page.selectOption("select[name=topic]", f.topic);
  if (f.email) await page.fill("input[name=email]", f.email);
  if (f.order) await page.selectOption("select[name=order]", f.order);
  await page.fill("textarea[name=message]", f.message);
  await page.click("form[data-testid=support-form] button[type=submit]");
  await page.waitForSelector("[data-testid=sent]", { timeout: 60_000 });
}

try {
  say("\n== signed out, English ==");
  const out = await browser.newContext({ viewport: SIZES.desktop });
  const p1 = await out.newPage();
  await p1.goto(`${app.url}/support?lang=en`);
  say(`FAQ items: ${await p1.locator("[data-testid=faq] details").count()}`);
  say(`order field shown: ${await p1.locator("select[name=order]")
    .count() > 0}`);
  await send(p1, { topic: "complaint", email: "Visitor@Shop.example",
    message: "Nobody answered my first email" });
  say("sent: " + await p1.locator("[data-testid=sent]").innerText());
  say("\n== signed out, Arabic ==");
  await p1.goto(`${app.url}/support?lang=ar`);
  say(`html dir: ${await p1.getAttribute("html", "dir")}`);
  await send(p1, { topic: "delivery", email: "zaid@shop.example",
    message: "لم أستلم الملف المضغوط" });
  say("sent: " + await p1.locator("[data-testid=sent]").innerText());
  await out.close();

  say("\n== signed in as the owner ==");
  const inn = await browser.newContext({ viewport: SIZES.desktop });
  const p2 = await inn.newPage();
  await signInAs(p2, app.url, "owner");
  await p2.goto(`${app.url}/support?lang=en`);
  const email = p2.locator("input[name=email]");
  say(`email prefilled: ${await email.inputValue()} (read-only: `
    + `${await email.getAttribute("readonly") !== null})`);
  say("orders offered: " + (await p2.locator("select[name=order] option")
    .allInnerTexts()).join(" | "));
  await send(p2, { topic: "payment", order: w.orderId,
    message: "The invoice shows the wrong business name" });
  say("sent: " + await p2.locator("[data-testid=sent]").innerText());
  await inn.close();

  say("\n== screenshots ==");
  const who: [string, string | null][] = [["signed-out", null],
    ["signed-in", "owner"]];
  for (const [name, ctx] of who) {
    for (const lang of ["en", "ar"] as const) {
      for (const [size, vp] of Object.entries(SIZES)) {
        const c = await browser.newContext({ viewport: vp,
          deviceScaleFactor: 1 });
        const pg = await c.newPage();
        if (ctx) await signInAs(pg, app.url, ctx);
        await pg.goto(`${app.url}/support?lang=${lang}`);
        await pg.waitForLoadState("networkidle");
        await pg.locator("[data-testid=faq] details").first()
          .locator("summary").click();
        const f = path.join(SHOTS, `${name}-${lang}-${size}.png`);
        await pg.screenshot({ path: f, fullPage: true });
        say(path.relative(path.resolve(WEB, "../.."), f));
        await c.close();
      }
    }
  }
} finally {
  await browser.close();
  app.stop();
}

say("\n== filed records (read back from the host) ==");
const read = spawnSync("npx", ["tsx", "scripts/support-read.ts", CLIENT,
  "operator-own"], { cwd: WEB, encoding: "utf8", env: { ...process.env,
  NODE_OPTIONS: "--import tsx", MARKETING_RUN_FOLDER: folder } });
say(read.status === 0 ? read.stdout.trimEnd() : read.stderr);
writeFileSync(OUT, log.join("\n") + "\n");
process.exit(0);
