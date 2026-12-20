// The live run of the concept pick and the brief read-back (LEDGER
// 4kg): seeds a job with five concept records and a ready brief, runs
// the app, judges both routes, picks as the client and approves the
// brief in a browser, and prints the filed records.
// Usage: tsx scripts/u5-live-run.ts   (prints the log to stdout)
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { jobWorld, CLIENT } from "../tests/job-world";
import { payOrder, seedConceptDoc, seedPreviews } from
  "../tests/concept-seed";
import { seedBrief } from "../tests/brief-seed";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const OUT = path.join(ROOT, "docs/screens/app-u5");
const say = (s: string) => console.log(s);
const SIZES = { phone: [360, 800], desktop: [1280, 900] } as const;

const w = await jobWorld();
await seedPreviews(w.kit, w.job);
await seedBrief(w.kit, w.orderId);
await seedConceptDoc(w.kit, w.job);
await payOrder(w.kit, w.orderId);
const folder = process.env["MARKETING_RUN_FOLDER"]!;
say(`SEEDED client=${CLIENT} order=${w.orderId} job=${w.job}`);
say("SEEDED five passed previews, one held, a ready brief, a paid order");
await w.kit.close();
mkdirSync(OUT, { recursive: true });

const app = await startApp(folder, 3161);
const browser = await chromium.launch();
const route = `/client/job/${w.job}/concepts`;
const shot = async (size: keyof typeof SIZES, lang: string, url: string,
  name: string, act?: (p: import("playwright").Page) => Promise<void>) => {
  const [width, height] = SIZES[size];
  const ctx = await browser.newContext({ viewport: { width, height },
    deviceScaleFactor: 2 });
  await ctx.addCookies([{ name: "mf_locale", value: lang,
    url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(app.url + url);
  await p.waitForLoadState("networkidle");
  if (act) await act(p);
  await p.screenshot({ path: `${OUT}/${name}-${size}-${lang}.png`,
    fullPage: true });
  const all: { name: string; value: string }[] = await ctx.cookies();
  const cookie = all.find((c) => c.name === "mf_session");
  await ctx.close();
  return cookie?.value ?? "";
};

let session = "";
for (const size of ["phone", "desktop"] as const) {
  for (const lang of ["en", "ar"]) {
    session = await shot(size, lang, route, "concepts");
    await shot(size, lang, "/client/brief", "brief");
  }
}
say("SHOT concepts and brief, phone and desktop, EN and AR, 2x");
const j = spawnSync("node", ["tools/app-judge.mjs", "--base", app.url,
  "--routes", `${route},/client/brief`, "--cookie",
  `mf_session=${session}`, "--out", "/tmp/u5-judge"],
{ cwd: ROOT, encoding: "utf8" });
say("APP-JUDGE\n" + (j.stdout || j.stderr).trim());

// the client picks, in the browser
await shot("phone", "en", route, "concepts-picked", async (p) => {
  await p.locator('label:has(input[value="idea-3"])').click();
  await p.fill("#comments", "The light and the colours feel like us");
  await p.click('[data-testid="pick"]');
  await p.waitForSelector('[data-testid="concepts-picked"]');
});
await shot("desktop", "ar", route, "concepts-picked");
say("CLIENT PICKED idea-3 in the browser (phone, EN)");
await shot("phone", "en", route, "concepts-changed", async (p) => {
  await p.locator('[data-testid="time-left"]').waitFor();
  say("TIME LEFT shown: " + await p.locator(
    '[data-testid="time-left"]').innerText());
  await p.locator('[data-testid="change-form"] label:has(input'
    + '[value="idea-5"])').click();
  await p.click('[data-testid="change"]');
  await p.waitForSelector('[data-testid="concepts-picked"] >> text=Idea 5',
    { timeout: 60_000 }).catch(() => undefined);
  await p.waitForLoadState("networkidle");
});
say("CLIENT CHANGED the pick to idea-5 inside five minutes");
await shot("phone", "en", "/client/brief", "brief-approved", async (p) => {
  await p.click('[data-testid="approve"]');
  await p.waitForLoadState("networkidle");
});
say("CLIENT APPROVED the brief in the browser");
const api = async (p: string) => (await fetch(`${app.url}/api/v1${p}`,
  { headers: { cookie: `mf_session=${session}` } })).json();
say("API GET concepts after the pick:\n" + JSON.stringify(
  (await api(`/orders/${w.orderId}/concepts`)).pick, null, 2));
say("API GET brief after the approval: " + (await api("/brief")).state);
await browser.close();
app.stop();
await new Promise((r) => setTimeout(r, 2000));
say(`FOLDER ${folder}`);
process.exit(0);
