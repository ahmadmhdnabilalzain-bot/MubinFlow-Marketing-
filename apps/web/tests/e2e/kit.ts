// What the browser tests share: a run folder made by the pilot's own
// scripted run for a made-up client, the application started on it,
// and a signed-in page. Chromium is the machine's pre-installed one.
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { launch, type Server } from "./launch";

const require = createRequire(import.meta.url);
export const { chromium } = require("playwright") as
  typeof import("playwright");

const WEB = path.resolve(import.meta.dirname, "../..");

/** A run folder for the made-up bakery, walked to the recommendation. */
export function makeRun(): string {
  const folder = mkdtempSync(path.join(tmpdir(), "web-run-"));
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return folder;
}

/** Gives a run folder its paid orders: accounts are connected only for
 * what a paid order names. */
export function addPaidOrders(folder: string): string {
  const r = spawnSync("npx", ["tsx", "scripts/add-paid-order.ts", folder],
    { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return folder;
}

export type { Server };

/** Starts the application on a folder, on a free port of its own, and
 * fails if it does not answer. `port` is only the one the caller wrote
 * into `env` addresses: they are moved to the port really used. */
export async function startApp(folder: string, port: number,
  env: Record<string, string> = {}): Promise<Server> {
  // WEB_DEV_FLAGS="--webpack" where Turbopack cannot follow a linked
  // node_modules out of the checkout
  const flags = (process.env.WEB_DEV_FLAGS ?? "").split(" ")
    .filter((f) => f !== "");
  const moved = (p: number) => Object.fromEntries(Object.entries(env).map(
    ([k, v]) => [k, v.replace(`//localhost:${port}`, `//localhost:${p}`)]));
  return launch({ command: "npx", cwd: WEB, ready: "/sign-in",
    args: (p) => ["next", "dev", ...flags, "-p", String(p)],
    env: (p) => ({ ...process.env, NODE_OPTIONS: "--import tsx",
      MARKETING_RUN_FOLDER: folder, MARKETING_DEV_SIGNIN: "1",
      MARKETING_BASE_PATH: "", ...moved(p) }) });
}

const SIGN_IN_MS = 180_000;

/** Signs a person from the development list in. */
export async function signInAs(page: import("playwright").Page,
  base: string, person: string): Promise<void> {
  await page.goto(`${base}/sign-in`);
  await page.selectOption("select", person);
  await page.click("form:has(select) button");
  // the page is idle before the answer arrives: wait for the sign-in to
  // have moved on, or the next page asked for is overtaken by its home
  await page.waitForURL((u: URL) => !u.pathname.endsWith("/sign-in"),
    { timeout: SIGN_IN_MS });
  // signed in: the signed-in pages' own way out is on the page
  await page.waitForSelector("svg.lucide-log-out",
    { state: "attached", timeout: SIGN_IN_MS });
}

/** The text of a page's main part once its loading skeleton is gone: a
 * page streams in after "load", and dev compiles it on first use. */
export async function mainText(page: import("playwright").Page):
  Promise<string> {
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m !== null && !/Loading your page/.test(m.innerText);
  }, null, { timeout: 90_000 });
  return page.locator("main").innerText();
}

/** Chooses a tier for 30 days with no service named: the older pick
 * that goes to the order and its payment (the pay code stays in place
 * behind the payments switch, LEDGER 4qq). A pick with a service opens
 * the job and lands in its intake chat instead. */
export async function pickTierForOrder(page: import("playwright").Page,
  tier: string): Promise<void> {
  await page.fill("input[name=days]", "30");
  await page.evaluate(() => document.querySelectorAll(
    "input[name=service]").forEach((r) => {
    (r as HTMLInputElement).checked = false;
  }));
  await page.click(`button[name=tier][value=${tier}]`);
}
