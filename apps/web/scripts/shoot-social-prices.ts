// Live proof (LEDGER 4kg, 4vf): one package-2 content order through the
// real order page and the real checkout on the local host, English and
// Arabic. Run: npx tsx scripts/shoot-social-prices.ts <screens-folder>
import fs from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld, seedNeeds } from "../tests/job-world";
import { LOCALE_COOKIE } from "../src/i18n/config";

const log = (s: string) => console.log(s);
async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  fs.mkdirSync(out, { recursive: true });
  const w = await jobWorld();
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  const start = new Date(Date.now() + 30 * 86_400_000).toISOString()
    .slice(0, 10);
  const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
    "organic-social");
  if (!c.ok || !c.job) throw new Error("no social order");
  await seedNeeds(w.kit, c.job);
  log(`order ${c.order.id} opened (organic-social, no package yet)`);
  await w.kit.close();
  const app = await startApp(folder, 3144, { MARKETING_SIGNUP: "scripted",
    MARKETING_SERVICE_FOLDER: folder, MARKETING_PAYMENTS: "1" });
  const browser = await (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox"] });
  try {
    for (const lang of ["en", "ar"] as const) {
      const ctx = await browser.newContext({ viewport: { width: 390,
        height: 1500 }, deviceScaleFactor: 2 });
      await ctx.addCookies([{ name: LOCALE_COOKIE, value: lang,
        url: app.url }]);
      const p = await ctx.newPage();
      p.setDefaultTimeout(120_000);
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/start/social?order=${c.order.id}`,
        { waitUntil: "networkidle" });
      if (lang === "en") {
        await p.check("input[name=on-instagram]");
        await p.fill("input[name=handle-instagram]", "kestrel.bakes");
        await p.check("input[name=goal][value=orders]");
      }
      if (lang === "en") await p.check("#pkg-2");
      const txt = await p.locator("main").innerText();
      log(`[${lang}] price step: ${
        txt.match(/AED [\d,.]+/g)?.join(" | ")}`);
      await p.screenshot({ path: path.join(out, `price-${lang}.png`),
        fullPage: true });
      if (lang === "en") {
        await p.click("form[data-testid=social-form] button[type=submit]");
        await p.waitForSelector("[data-testid=done]");
        const done = await p.locator("main").innerText();
        log(`[en] saved: ${done.replace(/\s+/g, " ").slice(0, 160)}`);
        await p.screenshot({ path: path.join(out, "saved-en.png"),
          fullPage: true });
        const pay = p.locator("[data-testid=pay] button");
        log(`[en] pay button shown: ${await pay.count() === 1}`);
        if (await pay.count() === 1) {
          await Promise.all([p.waitForURL(/checkout\/hosted|invoices/),
            pay.click()]);
          log(`[en] checkout page: ${p.url()}`);
          log(`[en] checkout text: ${(await p.locator("body")
            .innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
          await p.screenshot({ path: path.join(out, "checkout-en.png"),
            fullPage: true });
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); app.stop(); }
}
main().then(() => process.exit(0), (e) => {
  console.error(e); process.exit(1); });
