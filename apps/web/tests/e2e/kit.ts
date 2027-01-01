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

/** A run folder for the made-up bakery, walked to the paid order. */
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

/** Returns once a page's loading skeleton is gone: a page streams in
 * after "load", and dev compiles it on first use. The skeleton says it is
 * busy in every language. Needed before a read that does not wait. */
export async function loaded(page: import("playwright").Page):
  Promise<void> {
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m !== null && !m.querySelector("[role=status][aria-busy=true]");
  }, null, { timeout: 90_000 });
}

/** The text of a page's main part, once loaded. */
export async function mainText(page: import("playwright").Page):
  Promise<string> {
  await loaded(page);
  return page.locator("main").innerText();
}

/** Orders paid ads for 30 days and returns to the order at checkout
 * (a pick opens the job and lands in its intake chat). */
export async function orderAdsAtCheckout(page: import("playwright").Page) {
  const checkout = page.url();
  await page.fill("input[name=days]", "30");
  await page.check("input[name=service][value=paid-social]");
  await page.click("[data-testid=order-service]");
  await page.waitForURL(/\/client\/chat/, { timeout: 90_000 });
  await page.goto(checkout);
}
