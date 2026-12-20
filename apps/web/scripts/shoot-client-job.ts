// Takes the client job page in English and Arabic, at phone and
// desktop width, on a made-up bakery with a paid order, a build on a
// private link and a passed quality check. Run:
//   npx tsx scripts/shoot-client-job.ts <out-folder>
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { seedBuild } from "../tests/job-stage-view";
import { payByEvent } from "../tests/pay-by-event";

const STAGING_PORT = 3199;
const PAGE = (ar: boolean) => `<!doctype html><html lang="${ar ? "ar" : "en"
}" dir="${ar ? "rtl" : "ltr"}"><meta charset="utf-8"><body style="margin:0;`
  + `font:18px system-ui;background:#f6efe6;color:#3a2a1a"><header style="`
  + `padding:24px;background:#7a4b22;color:#fff"><b>${ar ? "مخبز كيستريل"
    : "Kestrel Bakery"}</b></header><main style="padding:24px"><h1>${ar
    ? "خبز طازج كل صباح" : "Fresh bread every morning"}</h1><p>${ar
    ? "اطلب قبل العاشرة ونوصل قبل الظهر." : "Order before ten, delivered "
      + "before noon."}</p></main></body></html>`;

async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  mkdirSync(out, { recursive: true });
  const w = await jobWorld();
  await payByEvent(w.w, CLIENT, w.orderId);
  await seedBuild(w.kit, w.job, process.env["PLAIN"] ? {} : { url:
    `http://localhost:${STAGING_PORT}/ (password, noindex)` });
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  await w.kit.close();
  const staging = createServer((req, res) => {
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.end(PAGE((req.url ?? "").startsWith("/ar")));
  }).on("error", () => undefined).listen(STAGING_PORT);
  const app = await startApp(folder, 3141, { MARKETING_SIGNUP: "scripted" });
  for (let i = 0; i < 300; i++) {
    try { if ((await fetch(`${app.url}/sign-in`)).ok) break; }
    catch { /* still compiling */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (process.env["SERVE"]) {
    console.log("serving", app.url, w.job);
    await new Promise(() => undefined);
  }
  // one browser per shot, in one process: the machine is small
  const launch = () => (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox",
    "--disable-dev-shm-usage", "--disable-gpu", "--single-process",
    "--no-zygote"] });
  let browser = await launch();
  try {
    for (const lang of ["en", "ar"] as const) {
      for (const [name, width, height] of [["phone", 390, 844],
        ["desktop", 1280, 900]] as const) {
        browser = await launch();
        const ctx = await browser.newContext({ viewport: { width, height },
          deviceScaleFactor: 1 });
        const p = await ctx.newPage();
        await signInAs(p, app.url, "owner");
        console.log("signed in");
        for (let i = 0; i < 6; i++) {
          try {
            await p.goto(`${app.url}/client/job/${w.job}?lang=${lang}`,
              { waitUntil: "domcontentloaded", timeout: 120_000 });
            break;
          } catch (e) { if (i === 5) throw e; }
        }
        console.log("loaded", lang, name);
        await p.waitForSelector("[data-testid=progress]");
        await p.waitForSelector("[data-testid=staging] iframe");
        console.log("iframe", lang, name);
        await p.waitForTimeout(1500);
        await p.screenshot({ path: path.join(out,
          `job-${lang}-${name}.png`), fullPage: true });
        await ctx.close(); await browser.close();
      }
    }
  } finally {
    await browser.close(); app.stop(); staging.close();
  }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
