// Captures the client app's screens on fictional demo data, run
// locally: no sign-in to staging, no model or payment call. From
// apps/web:
//   npx tsx ../../lab/w-marketing-screens/capture.ts <out-folder>
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, makeRun, signInAs, startApp } from
  "../../apps/web/tests/e2e/kit";
import { conceptShots } from "./concept-pages";
import { ORDER, seed } from "./seed";
import { artOf, openPage, shoot, type Shot } from "./shoot";

type Browser = import("playwright").Browser;
const OUT = path.resolve(process.argv[2] ?? "shots");

const websiteShots = (job: string): Shot[] => [
  { name: "dashboard", url: "/client" },
  { name: "dashboard", url: "/client", ar: true },
  { name: "order-timeline", url: job },
  { name: "order-timeline", url: job, ar: true },
  { name: "concepts", url: `${job}/concepts` },
  { name: "content-calendar", url: `/client/month/${ORDER}`,
    from: "Posts", clip: { to: "Also shared as a story", cards: 2 } }];

/** The month's first post and the first two ideas, as a phone shows
 * them. */
const phoneShots = (job: string): Shot[] => [{ name: "content-calendar",
  url: `/client/month/${ORDER}`, phone: true, from: "Posts",
  clip: { to: "Also shared as a story", cards: 1 } },
{ name: "concepts", url: `${job}/concepts`, phone: true,
  from: "Choose your direction", clip: { to: "Order today, collect warm",
    cards: 1 } }];

const FIGURE_SHOTS: Shot[] = [
  { name: "results", url: "/client/figures", from: "Your targets" },
  { name: "approvals", url: "/client/waiting" }];

/** The pilot's demo run with posts to approve and figures. */
function figuresRun(): string {
  const folder = makeRun();
  for (const s of ["add-pieces", "add-figures"]) {
    const r = spawnSync("npx", ["tsx", `scripts/${s}.ts`, folder],
      { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
  return folder;
}

async function run(browser: Browser, folder: string, port: number,
  shots: Shot[], env: Record<string, string> = {}) {
  const app = await startApp(folder, port, env);
  try {
    const p = await openPage(browser, shots[0]?.phone);
    await signInAs(p, app.url, "owner");
    for (const s of shots) await shoot(p, app.url, OUT, s);
  } finally { app.stop(); }
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const figures = figuresRun();
  const browser = await chromium.launch();
  try {
    const w = await seed(await conceptShots(browser, artOf));
    // the seed needs these; the servers must start without them
    for (const k of ["MARKETING_AUTH", "MARKETING_SERVICE_FOLDER",
      "MARKETING_RUN_FOLDER"]) delete process.env[k];
    await run(browser, w.folder, 3161, websiteShots(
      `/client/job/${w.job}`), { MARKETING_SERVICE_FOLDER: w.folder,
      MARKETING_SIGNUP: "scripted", MARKETING_SIGNUP_DEMO_TIERS: "1" });
    await run(browser, w.folder, 3165, phoneShots(
      `/client/job/${w.job}`), {
      MARKETING_SERVICE_FOLDER: w.folder, MARKETING_SIGNUP: "scripted",
      MARKETING_SIGNUP_DEMO_TIERS: "1" });
    await run(browser, figures, 3163, FIGURE_SHOTS);
  } finally { await browser.close(); }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
