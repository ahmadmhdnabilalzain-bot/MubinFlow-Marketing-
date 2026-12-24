// The live run of the two client screens that had fallen back to
// English (LEDGER 4kg, 4me, 4rh): the job page and the checkout in
// Arabic, in Chromium, for a made-up bakery with a paid order. Each
// screen's lines with no Arabic letter are listed beside the shots.
//   node --import tsx scripts/arabic-screens-live-run.ts <out-folder>
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import ar from "../src/messages/ar.json";

async function seed() {
  const w = await jobWorld();
  await payByEvent(w.w, CLIENT, w.orderId);
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  await w.kit.close();
  return { folder, job: w.job };
}

async function main() {
  const out = path.resolve(process.argv[2] ?? "arabic-screens");
  mkdirSync(out, { recursive: true });
  const { folder, job } = await seed();
  const app = await startApp(folder, 3147,
    { MARKETING_SIGNUP: "scripted" });
  const said: string[] = [];
  const browser = await chromium.launch();
  const screens = [
    ["job", `/client/job/${job}`, ar.me.job.hosting?.title],
    ["checkout", `/checkout/${CLIENT}`, ar.signup.checkout.title],
  ] as const;
  try {
    for (const [name, url, approved] of screens) {
      for (const [width, height] of [[390, 844], [1440, 900]] as const) {
        const ctx = await browser.newContext({ deviceScaleFactor: 1,
          viewport: { width, height } });
        const p = await ctx.newPage();
        await signInAs(p, app.url, "owner");
        await p.goto(`${app.url}${url}?lang=ar`,
          { waitUntil: "networkidle", timeout: 180_000 });
        const main = p.locator("main").first();
        const text: string = await main.innerText({ timeout: 180_000 });
        const latin = [...new Set(text.split("\n").map((l) => l.trim())
          .filter((l) => /[A-Za-z]{3}/.test(l)
            && !/[\u0600-\u06FF]/.test(l)))];
        const dir = await p.locator("html").getAttribute("dir");
        const sideways = await p.evaluate(() => document.documentElement
          .scrollWidth - document.documentElement.clientWidth);
        said.push(`${name} ${width}: dir=${dir} sideways=${sideways} `
          + `latin=${JSON.stringify(latin)}`);
        console.log(said.at(-1));
        await p.screenshot({ fullPage: true,
          path: path.join(out, `${name}-ar-${width}.png`) });
        assert.equal(dir, "rtl");
        assert.ok(sideways <= 0, "no sideways scroll");
        assert.ok(!approved || text.includes(approved.split("{")[0]!),
          `${name} shows its approved Arabic`);
        await ctx.close();
      }
    }
    writeFileSync(path.join(out, "arabic-run.txt"),
      `${said.join("\n")}\n`);
  } finally {
    await browser.close();
    app.stop();
  }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
