// The live proof (LEDGER 4kg, 5bz): real agents on the real app, one
// played client from the first word to the approved list, with "are you
// there?", a change of mind mid-turn, a closed tab, a slow client and a
// return the next day. Ceiling 3 dollars; it stops at 2.50.
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/live-chat-proof.ts <folder>
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, openSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs } from "../tests/e2e/kit";
import { freePort } from "../tests/e2e/launch";
import { jobWorld } from "../tests/job-world";
import { answerAs, spentSince } from "./live-chat-player";

type Page = import("playwright").Page;
type BrowserContext = ReturnType<Page["context"]>;
const WEB = path.resolve(import.meta.dirname, "..");
const out = path.resolve(process.argv[2] ?? "proof");
mkdirSync(out, { recursive: true });
process.env["MF_JOBS_ROOT"] = path.join(out, "jobs");
await (await jobWorld()).kit.close();
const port = await freePort();
const url = `http://localhost:${port}`;
const serverLog = openSync(path.join(out, "server.log"), "a");
let server: ChildProcess | undefined;
const stop = () => {
  if (server?.pid === undefined) return;
  process.kill(-server.pid, "SIGKILL");
  server = undefined;
};
process.on("exit", stop);
async function start(preload = "") {
  server = spawn("npx", ["next", "dev", "-p", String(port)], { cwd: WEB,
    detached: true, stdio: ["ignore", serverLog, serverLog],
    env: { ...process.env, NODE_OPTIONS: `--import tsx ${preload}`,
      MARKETING_DEV_SIGNIN: "1", MARKETING_BASE_PATH: "",
      NODE_USE_ENV_PROXY: "1", MARKETING_TEST_OPEN_RELEASE: "1",
      MARKETING_CHAT_MODEL: "claude-sonnet-5-6" } });
  for (let i = 0; i < 480; i += 1) {
    if (await fetch(`${url}/sign-in`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("the application did not start");
}
const t0 = Date.now();
const said: string[] = [];
const note = (s: string) => {
  said.push(`[${((Date.now() - t0) / 1000).toFixed(0)}s] ${s}`);
  console.log(said.at(-1));
  writeFileSync(path.join(out, "talk.txt"), `${said.join("\n")}\n`);
};
const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

async function open(c: BrowserContext): Promise<Page> {
  const p = await c.newPage();
  await p.goto(`${url}/client/chat?lang=en`,
    { timeout: 180_000, waitUntil: "networkidle" });
  if (new URL(p.url()).pathname === "/sign-in") {
    await signInAs(p, url, "owner");
    await p.goto(`${url}/client/chat?lang=en`,
      { timeout: 180_000, waitUntil: "networkidle" });
  }
  return p;
}
const view = async (p: Page) => (await (await p.request.get(
  `${url}/client/talk?talk=website`)).json()) as { busy: boolean;
  extras: { from: string; code?: string }[] };
const say = async (p: Page, words: string) => {
  await p.locator('[data-testid="live-talk"] textarea').fill(words);
  await p.locator('[data-testid="talk-send"]').click();
  note(`client: ${words}`);
};
/** Waits for the turn to end, then reads the agent's answer. */
async function answered(p: Page, since: number): Promise<string> {
  await sleep(4);
  for (let i = 0; i < 300 && (await view(p)).busy; i += 1) {
    const lines = (await view(p)).extras.filter((e) => e.code);
    if (i % 15 === 0 && lines.length > 0) {
      note(`on screen while waiting: ${lines.map((l) => l.code).join()}`);
    }
    await sleep(2);
  }
  await p.reload({ waitUntil: "networkidle", timeout: 180_000 });
  const last = await p.locator(
    '[data-testid="thread-entry"]:has(svg.lucide-bot)').allInnerTexts();
  const text = last.slice(-2).join("\n").replace(/\n+/g, " ");
  note(`agent (${((Date.now() - since) / 1000).toFixed(0)}s, spent $${
    spentSince(t0).toFixed(2)}): ${text}`);
  return text;
}
const shot = (p: Page, name: string) => p.screenshot({
  path: path.join(out, `${name}.png`), fullPage: true });
const ready = (p: Page) => p.getByTestId("approve").count()
  .then((n: number) => n > 0);
/** The same talk on a laptop, photographed. */
async function laptop(name: string) {
  const c = await browser.newContext({ viewport: { width: 1280,
    height: 800 } });
  const q = await open(c);
  await shot(q, name);
  await c.close();
}

await start();
const browser = await chromium.launch();
const phone = await browser.newContext({ viewport: { width: 390,
  height: 844 }, isMobile: true, hasTouch: true });
let p = await open(phone);
let since = Date.now();
await p.getByRole("button", { name: /start/i }).click();
await p.waitForSelector('[data-testid="reply"]', { timeout: 120_000 });
let agent = await answered(p, since);
await shot(p, "20-real-agent-opens");

for (let turn = 1; turn <= 9 && !(await ready(p)); turn += 1) {
  if (spentSince(t0) > 2.6) { note("stopped at the spend ceiling"); break; }
  if (turn === 4) {
    note("the client leaves for the day; the clock moves on 24 hours");
    await p.close();
    stop();
    const day = path.join(out, "one-day-later.mjs");
    writeFileSync(day, "const D = Date; const by = 86_400_000;\n"
      + "globalThis.Date = new Proxy(D, {\n"
      + "  construct: (_, a) => a.length ? new D(...a)\n"
      + "    : new D(D.now() + by),\n"
      + "  get: (t, k) => k === \"now\" ? () => D.now() + by\n"
      + "    : Reflect.get(t, k) });\n");
    await start(`--import ${day}`);
    p = await open(phone);
    await shot(p, "23-real-next-day");
    await laptop("23b-real-next-day-laptop");
  }
  const words = await answerAs(agent);
  if (turn === 3) {
    note("the client is slow: 3 minutes before answering");
    await sleep(180);
  }
  since = Date.now();
  await say(p, words);
  if (turn === 1) {
    await sleep(6);
    await say(p, "are you there?");
    await sleep(8);
    await shot(p, "21-real-are-you-there");
  }
  if (turn === 2) {
    await sleep(5);
    await say(p, "Sorry, change that: we close Mondays, not Fridays.");
    await shot(p, "22-real-change-of-mind");
  }
  if (turn === 5) {
    await sleep(2);
    note("the tab is closed while the agent works");
    await p.close();
    await sleep(45);
    p = await open(phone);
  }
  agent = await answered(p, since);
}
await shot(p, "24-real-list");
if (await ready(p)) {
  await p.getByTestId("approve").click();
  await p.waitForLoadState("networkidle");
  note("the client approves the list: the interview is finished");
  await shot(p, "25-real-approved");
  await laptop("26-real-approved-laptop");
} else note("NOT finished: no list to approve");
note(`spent on chat calls: $${spentSince(t0).toFixed(2)}`);
await browser.close();
stop();
process.exit(0);
