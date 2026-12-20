// What the browser tests share: a run folder made by the pilot's own
// scripted run for a made-up client, the application started on it,
// and a signed-in page. Chromium is the machine's pre-installed one.
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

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

export type Server = { url: string; stop(): void };

/** Starts the application on a folder; waits until it answers. */
export async function startApp(folder: string, port: number,
  env: Record<string, string> = {}): Promise<Server> {
  // WEB_DEV_FLAGS="--webpack" where Turbopack cannot follow a linked
  // node_modules out of the checkout
  const flags = (process.env.WEB_DEV_FLAGS ?? "").split(" ")
    .filter((f) => f !== "");
  const child: ChildProcess = spawn("npx", ["next", "dev", ...flags, "-p",
    String(port)], { cwd: WEB, stdio: "ignore", detached: true,
    env: { ...process.env, NODE_OPTIONS: "--import tsx",
      MARKETING_RUN_FOLDER: folder, MARKETING_DEV_SIGNIN: "1",
      MARKETING_BASE_PATH: "", ...env } });
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(`${url}/sign-in`)).ok) break; }
    catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return { url, stop: () => {
    try { process.kill(-(child.pid as number), "SIGTERM"); }
    catch { /* gone */ }
  } };
}

/** Signs a person from the development list in. */
export async function signInAs(page: import("playwright").Page,
  base: string, person: string): Promise<void> {
  await page.goto(`${base}/sign-in`);
  await page.selectOption("select", person);
  await page.click("form:has(select) button");
  await page.waitForLoadState("networkidle");
}
