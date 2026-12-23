// Captures the client app's screens on fictional demo data, run
// locally: no sign-in to staging, no model or payment call. From
// apps/web:
//   npx tsx ../../lab/w-marketing-screens/capture.ts <out-folder>
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from
  "../../apps/web/tests/e2e/kit";
import { conceptShots } from "./concept-pages";
import { ORDER, seed } from "./seed";
import { openPage, shoot, type Shot } from "./shoot";
import { picture } from "./pictures";

type Browser = import("playwright").Browser;
const artOf = (n: number) => readFileSync(picture(n));
const OUT = path.resolve(process.argv[2] ?? "shots");

type Cards = [number, number];
/** name, address, the cards a wide screen shows, the cards a phone
 * shows, the heading over them, whether its Arabic is complete. The
 * month page holds "Calendar" and its dates in English. */
const PAGES = (job: string): [string, string, Cards | null, Cards,
  boolean, boolean][] => [
  ["dashboard", "/client", null, [0, 1], false, true],
  ["order-timeline", job, null, [0, 0], false, true],
  ["concepts", `${job}/concepts`, [0, 2], [0, 0], true, true],
  ["content-calendar", `/client/month/${ORDER}`, [11, 12], [0, 0], false,
    false],
  ["results", "/client/figures", [0, 1], [0, 0], true, true],
  ["approvals", `/client/month/${ORDER}`, [13, 14], [13, 13], false,
    false],
  // the whole month with its pictures, and every website idea
  ["month", `/client/month/${ORDER}`, [0, 15], [0, 0], false, false],
  ["ideas", `${job}/concepts`, [0, 4], [0, 0], true, true]];

/** ONLY=month,ideas retakes those alone, on a wide screen. */
const ONLY = process.env["ONLY"]?.split(",");

const shots = (job: string, phone: boolean): Shot[] => PAGES(job)
  .filter(([name]) => !ONLY || ONLY.includes(name))
  .flatMap(([name, url, wide, narrow, head, arabic]) => {
    const cards = phone ? narrow : wide;
    return cards ? (arabic ? [false, true] : [false]).map((ar) =>
      // a phone's results card stands alone, so it is near a broker
      // screen's shape and can stand level with one
      ({ name, url, ar, phone, cards,
        head: head && !(phone && name === "results") })) : [];
  });

async function run(browser: Browser, folder: string, port: number,
  list: Shot[], env: Record<string, string>) {
  const app = await startApp(folder, port, env);
  try {
    const p = await openPage(browser, list[0]?.phone);
    await signInAs(p, app.url, "owner");
    // the first page after signing in can still land on the dashboard
    await p.goto(`${app.url}/client`, { waitUntil: "networkidle" });
    for (const s of list) {
      await shoot(p, app.url, OUT, s).catch((e) => console.error(
        "MISSED", s.name, s.ar, s.phone, String(e).slice(0, 200)));
    }
  } finally { app.stop(); }
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    const w = await seed(await conceptShots(browser, artOf));
    // the seed needs these; the server must start without them
    for (const k of ["MARKETING_AUTH", "MARKETING_SERVICE_FOLDER",
      "MARKETING_RUN_FOLDER"]) delete process.env[k];
    const env = { MARKETING_SERVICE_FOLDER: w.folder,
      MARKETING_SIGNUP: "scripted", MARKETING_SIGNUP_DEMO_TIERS: "1" };
    const job = `/client/job/${w.job}`;
    await run(browser, w.folder, 3161, shots(job, false), env);
    if (!ONLY) {
      await run(browser, w.folder, 3165, shots(job, true), env);
    }
  } finally { await browser.close(); }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
