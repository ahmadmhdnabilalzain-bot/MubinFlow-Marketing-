// The live run of the hand-over page (LEDGER 4kg, 4qt, 4rz): the local
// app in Chromium, a made-up bakery with a paid order, a zip handed
// over and its own domain named. The page shows the zip, the guide and
// the records to set, and asks for no password and no host access.
//   node --import tsx scripts/handover-live-run.ts <out-folder>
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { jobAct } from "../src/server/data/mine-job";

const HOST_ENV = { MARKETING_SIGNUP: "scripted",
  MARKETING_SITE_HOST_IP: "192.0.2.10",
  MARKETING_SITE_HOST_CNAME: "sites.mubinflow.example",
  MARKETING_OPERATIONS_EMAIL: "operations@mubinflow.example" };
const ZIP = "kestrel-bakery-site.zip";

async function seed() {
  const w = await jobWorld();
  await payByEvent(w.w, CLIENT, w.orderId);
  const f = new FormData();
  for (const [k, v] of Object.entries({ host: "cloudflare",
    registrar: "Cloudflare", domain: "kestrel-bakery.example" })) {
    f.set(k, v);
  }
  assert.ok((await jobAct(w.owner, CLIENT, w.job, "saveHosting", f)).ok);
  const put = await w.kit.ports.store.create(CLIENT, "job-delivery", {
    client: CLIENT, jobNumber: w.job, version: 1, kind: "zip",
    host: "none-yet", name: ZIP, stored: `delivery/${ZIP}`,
    sha256: "a".repeat(64), bytes: 48_213,
    files: [{ path: "index.html", bytes: 4_096 }],
    at: new Date().toISOString() });
  assert.ok(put.ok, JSON.stringify(put));
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  await w.kit.close();
  return { folder, job: w.job };
}

async function main() {
  const out = path.resolve(process.argv[2] ?? "handover-screens");
  mkdirSync(out, { recursive: true });
  const { folder, job } = await seed();
  const app = await startApp(folder, 3143, HOST_ENV);
  const said: string[] = [];
  const browser = await chromium.launch();
  try {
    for (const lang of ["en", "ar"]) {
      for (const [width, height] of [[390, 844], [1440, 900]] as const) {
        const ctx = await browser.newContext({ deviceScaleFactor: 1,
          viewport: { width, height } });
        const p = await ctx.newPage();
        await signInAs(p, app.url, "owner");
        await p.goto(`${app.url}/client/job/${job}?lang=${lang}`,
          { waitUntil: "domcontentloaded", timeout: 180_000 });
        const card = p.locator("[data-testid=hosting]");
        await card.waitFor({ timeout: 180_000 });
        const seen = {
          dir: await p.locator("html").getAttribute("dir"),
          zip: (await card.locator("[data-testid=guide-in-zip]")
            .textContent())?.includes(ZIP),
          records: await card.locator("[data-testid=records] li")
            .allTextContents(),
          guideSteps: await card.locator("[data-testid=guide] li").count(),
          passwordFields: await p.locator("input[type=password]").count(),
          hostAccess: await p.locator("[data-testid=host-access]").count(),
          sideways: await p.evaluate(() => document.documentElement
            .scrollWidth - document.documentElement.clientWidth),
        };
        said.push(`${lang} ${width}: ${JSON.stringify(seen)}`);
        console.log(said.at(-1));
        await p.screenshot({ fullPage: true,
          path: path.join(out, `handover-${lang}-${width}.png`) });
        await card.screenshot({
          path: path.join(out, `hosting-${lang}-${width}.png`) });
        assert.equal(seen.dir, lang === "ar" ? "rtl" : "ltr");
        assert.ok(seen.zip && seen.records.length === 2);
        assert.equal(seen.passwordFields + seen.hostAccess, 0);
        assert.ok(seen.sideways <= 0);
        await ctx.close();
      }
    }
    writeFileSync(path.join(out, "handover-run.txt"),
      `${said.join("\n")}\n`);
  } finally {
    await browser.close();
    app.stop();
  }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
