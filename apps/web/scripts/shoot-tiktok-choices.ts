// Live proof (LEDGER 4kg): the client's TikTok choices page on the local
// host, phone and computer, English and Arabic; a choice saved through
// the real form. Run: npx tsx scripts/shoot-tiktok-choices.ts <folder>
import fs from "node:fs";
import path from "node:path";
import { fileRecords } from
  "../../../packages/worker-service/src/records";
import { ASKS, CHOICES } from
  "../../../packages/worker-service/src/schedule-post-tiktok";
import { LOCALE_COOKIE } from "../src/i18n/config";
import { chromium, makeRun, signInAs, startApp } from "../tests/e2e/kit";

const C = "demo-bakery";
const ask = (piece: string, video: boolean, day: string) => ({ client: C,
  order: "o1", piece, accountId: "tt1", username: "demo.bakery",
  caption: "Fresh bread from seven\nخبز طازج من السابعة", video,
  publishAt: `2026-12-${day}T14:00:00.000Z`, hash: "f1",
  askedAt: "2026-12-23T06:00:00.000Z", allowed: { levels:
    ["PUBLIC_TO_EVERYONE", "SELF_ONLY"], comment: true, duet: video,
  stitch: video } });

async function main() {
  const out = path.resolve(process.argv[2] ?? "screens");
  fs.mkdirSync(out, { recursive: true });
  const folder = makeRun();
  const records = fileRecords(path.join(folder, "service"));
  await records.put(ASKS, `${C}/o1/s1`, ask("s1", true, "28"));
  await records.put(ASKS, `${C}/o1/s2`, ask("s2", false, "30"));
  const app = await startApp(folder, 3147, {
    MARKETING_SERVICE_FOLDER: folder });
  const browser = await (chromium.launch as (o: object) =>
    ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox"] });
  try {
    for (const [lang, size, w] of [["en", "phone", 390],
      ["ar", "phone", 390], ["en", "computer", 1280],
      ["ar", "computer", 1280]] as const) {
      const ctx = await browser.newContext({ deviceScaleFactor: 1,
        viewport: { width: w, height: 900 } });
      await ctx.addCookies([{ name: LOCALE_COOKIE, value: lang,
        url: app.url }]);
      const p = await ctx.newPage();
      p.setDefaultTimeout(120_000);
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/tiktok`, { waitUntil: "networkidle" });
      console.log(`[${lang} ${size}] posts: ${await p.locator(
        "[data-testid=tiktok-post]").count()}`);
      await p.screenshot({ fullPage: true,
        path: path.join(out, `tiktok-${size}-${lang}.png`) });
      if (lang === "en" && size === "phone") {
        const form = p.locator("[data-testid=tiktok-post]").first();
        await form.locator("select").selectOption("PUBLIC_TO_EVERYONE");
        await form.locator("input[name=comment]").check();
        await form.locator("input[value=brand_organic]").check();
        await form.locator("input[name=consent]").check();
        await form.locator("button[type=submit]").click();
        await p.waitForSelector("[data-testid=answer]");
        console.log(`[en] answer: ${await p.locator(
          "[data-testid=answer]").innerText()}`);
        console.log(`[en] stored: ${JSON.stringify(await records.get(
          CHOICES, `${C}/o1/s1/f1`))}`);
        await p.screenshot({ fullPage: true,
          path: path.join(out, "tiktok-saved-en.png") });
      }
      await ctx.close();
    }
  } finally { await browser.close(); app.stop(); }
}
void main();
