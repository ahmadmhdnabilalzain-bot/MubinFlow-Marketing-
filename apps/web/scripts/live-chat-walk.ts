// The live chat in a real browser on the real application (LEDGER
// 5bz): laptop and phone, a turn of over two minutes with "are you
// there?" in it, the server killed and started mid-turn, the page
// closed and opened a simulated day later. The agent is the recorded
// stand-in, made slow; the invented client is the pilot's bakery.
// Usage: tsx scripts/live-chat-walk.ts <out-folder>
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, openSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "playwright";
import { chromium, signInAs } from "../tests/e2e/kit";
import { freePort } from "../tests/e2e/launch";
import { CLIENT, jobWorld } from "../tests/job-world";

const WEB = path.resolve(import.meta.dirname, "..");
const out = path.resolve(process.argv[2] ?? "screens");
mkdirSync(out, { recursive: true });
const w = await jobWorld();
const folder = process.env["MARKETING_RUN_FOLDER"]!;
// the second order of the same client, paid before the walk begins
const later = new Date(Date.now() + 90 * 86_400_000).toISOString()
  .slice(0, 10);
const second = await w.w.flow.choose(CLIENT, "lean",
  { start: later, days: 30 }, "logo-identity");
if (!second.ok) throw new Error(second.message);
await w.kit.close();
const port = await freePort();
const url = `http://localhost:${port}`;
const t0 = Date.now();
const said: string[] = [];
const log = (s: string) => {
  const line = `[${((Date.now() - t0) / 1000).toFixed(0)}s] ${s}`;
  said.push(line);
  console.log(line);
};

// how long the stand-in agent takes: over two minutes unless asked
const SECONDS = process.env["WALK_SECONDS"] ?? "135";
const serverLog = openSync(path.join(out, "server.log"), "a");
let server: ChildProcess | undefined;
async function start(extra: Record<string, string> = {}) {
  server = spawn("npx", ["next", "dev", "-p", String(port)], { cwd: WEB,
    detached: true,
    stdio: ["ignore", serverLog, serverLog], env: { ...process.env,
      NODE_OPTIONS: `--import tsx ${extra["PRELOAD"] ?? ""}`,
      MARKETING_RUN_FOLDER: folder, MARKETING_DEV_SIGNIN: "1",
      MARKETING_BASE_PATH: "", MARKETING_CHAT_STANDIN: "1",
      MARKETING_CHAT_STANDIN_SECONDS: SECONDS } });
  for (let i = 0; i < 480; i += 1) {
    const ok = await fetch(`${url}/sign-in`).then((r) => r.ok,
      () => false);
    if (ok) return log("server up");
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("the application did not start");
}
const stop = () => {
  if (server?.pid === undefined) return;
  process.kill(-server.pid, "SIGKILL");
  server = undefined;
};
const kill = () => { stop(); log("server KILLED"); };
// a walk that fails leaves no server running
process.on("exit", stop);
const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
const shot = async (p: Page, name: string) => {
  await p.screenshot({ path: path.join(out, `${name}.png`),
    fullPage: true });
  log(`picture ${name}: waiting="${(await p.locator(
    '[data-testid="talk-waiting"]').first().textContent({ timeout: 1000 })
    .catch(() => "")) ?? ""}"`);
};
const open = async (p: Page, lang = "en") => {
  await p.goto(`${url}/client/chat?lang=${lang}`, { timeout: 180_000,
    waitUntil: "networkidle" });
};
const say = async (p: Page, words: string) => {
  await p.locator('[data-testid="live-talk"] textarea').fill(words);
  await p.locator('[data-testid="talk-send"]').click();
  log(`client: ${words}`);
};
const talk = async (p: Page) => (await p.locator("main").innerText())
  .split("\n").filter(Boolean);

await start();
const browser = await chromium.launch();
const laptop = await browser.newContext({
  viewport: { width: 1280, height: 900 } });
const L = await laptop.newPage();
await signInAs(L, url, "owner");
await open(L);
await L.getByRole("button", { name: /start/i }).click();
await L.waitForSelector('[data-testid="reply"]', { timeout: 90_000 });
await shot(L, "1-laptop-agent-opens");

await say(L, "We are a family bakery in Dubai, like https://example.com/");
await sleep(1.5);
await shot(L, "2-laptop-seen-and-writing");
await L.locator('[data-testid="live-talk"] textarea')
  .fill("half typed, not sent");
await sleep(14);
await shot(L, "3-laptop-true-step-after-10s");
log(`typed words still there: ${await L.locator(
  '[data-testid="live-talk"] textarea').inputValue()}`);
await say(L, "are you there?");
await sleep(4);
await shot(L, "4-laptop-are-you-there");

const phone = await browser.newContext({ viewport: { width: 390,
  height: 844 }, isMobile: true, hasTouch: true });
const P = await phone.newPage();
await signInAs(P, url, "owner");
await open(P);
await shot(P, "5-phone-same-talk");
await open(P, "ar");
await shot(P, "6-phone-arabic");

kill();
await sleep(5);
await shot(L, "7-laptop-server-down");
await start();
await sleep(20);
await L.reload({ waitUntil: "networkidle", timeout: 180_000 });
await signInIfOut(L);
await shot(L, "8-laptop-after-restart");
await sleep(150);
await shot(L, "9-laptop-over-two-and-a-half-minutes");
await L.waitForFunction(() => !document.querySelector(
  '[data-testid="talk-waiting"]')?.textContent, null,
{ timeout: 400_000 });
await sleep(3);
await shot(L, "10-laptop-answered");
log(`talk:\n${(await talk(L)).join("\n")}`);
// a second order of the same client, in its own talk
await L.goto(`${url}/client/chat?service=logo-identity`,
  { timeout: 180_000, waitUntil: "networkidle" });
const start2 = L.locator('[data-testid="chat-none"] button');
if (await start2.count()) {
  await start2.click();
  await L.waitForSelector('[data-testid="reply"]', { timeout: 90_000 });
} else log("the second service offers no start: no second order here");
await shot(L, "10b-laptop-second-order");
log(`second order:\n${(await talk(L)).join("\n")}`);
await L.close();
await P.close();

kill();
const day = path.join(out, "one-day-later.mjs");
writeFileSync(day, "const D = Date; const by = 86_400_000;\n"
  + "globalThis.Date = new Proxy(D, {\n"
  + "  construct: (_, a) => a.length ? new D(...a)\n"
  + "    : new D(D.now() + by),\n"
  + "  get: (t, k) => k === \"now\" ? () => D.now() + by\n"
  + "    : Reflect.get(t, k) });\n");
await start({ PRELOAD: `--import ${day}` });
const again = await phone.newPage();
await signInAs(again, url, "owner");
await open(again);
await shot(again, "11-phone-a-day-later");
log(`talk a day later:\n${(await talk(again)).join("\n")}`);

writeFileSync(path.join(out, "walk.txt"), `${said.join("\n")}\n`);
await browser.close();
kill();

async function signInIfOut(p: Page) {
  if (new URL(p.url()).pathname !== "/sign-in") {
    return log("still signed in after the restart");
  }
  log("signed out by the restart; signing in again");
  await shot(p, "8a-laptop-signed-out");
  await signInAs(p, url, "owner");
  await p.waitForSelector('[data-testid="live-talk"]',
    { timeout: 180_000 });
  log(`signing in led back to ${new URL(p.url()).pathname}`);
}
