// The server gone while the client writes (LEDGER 5bz): the screen says
// so, keeps the words, and sends them by itself when the service is
// back. Usage: tsx scripts/live-chat-offline.ts <out-folder>
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, openSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs } from "../tests/e2e/kit";
import { freePort } from "../tests/e2e/launch";
import { jobWorld } from "../tests/job-world";

const WEB = path.resolve(import.meta.dirname, "..");
const out = path.resolve(process.argv[2] ?? "screens");
mkdirSync(out, { recursive: true });
await (await jobWorld()).kit.close();
const port = await freePort();
const url = `http://localhost:${port}`;
const log = openSync(path.join(out, "server.log"), "a");
let server: ChildProcess | undefined;
const stop = () => {
  if (server?.pid === undefined) return;
  process.kill(-server.pid, "SIGKILL");
  server = undefined;
};
process.on("exit", stop);
async function start() {
  server = spawn("npx", ["next", "dev", "-p", String(port)], { cwd: WEB,
    detached: true, stdio: ["ignore", log, log], env: { ...process.env,
      NODE_OPTIONS: "--import tsx", MARKETING_DEV_SIGNIN: "1",
      MARKETING_BASE_PATH: "", MARKETING_CHAT_STANDIN: "1" } });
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
  writeFileSync(path.join(out, "offline.txt"), `${said.join("\n")}\n`);
};

await start();
const browser = await chromium.launch();
const p = await (await browser.newContext({
  viewport: { width: 390, height: 844 } })).newPage();
await signInAs(p, url, "owner");
await p.goto(`${url}/client/chat?lang=en`,
  { timeout: 180_000, waitUntil: "networkidle" });
await p.getByRole("button", { name: /start/i }).click();
await p.waitForSelector('[data-testid="reply"]', { timeout: 90_000 });
const box = p.locator('[data-testid="live-talk"] textarea');
const shot = (name: string) => p.screenshot({
  path: path.join(out, `${name}.png`), fullPage: true });

stop();
note("server KILLED");
await box.fill("We are a family bakery in Dubai, like https://example.com/");
const cut = Date.now();
await p.locator('[data-testid="talk-send"]').click();
await p.locator('[data-testid="talk-unsent"]').waitFor({ timeout: 20_000 });
note(`the screen says it after ${Date.now() - cut} ms`);
await box.fill("half typed while offline");
await shot("14-offline-words-kept");
await start();
note("server up");
// the dev host forgets its sessions at a restart: the page then asks
// for a sign-in, and what waits on the device goes after it
await p.waitForURL(/sign-in/, { timeout: 30_000 }).then(async () => {
  note("the restart signed the client out; signing in again");
  await signInAs(p, url, "owner");
  await p.goto(`${url}/client/chat?lang=en`,
    { timeout: 180_000, waitUntil: "networkidle" });
}, () => note("still signed in"));
await p.locator('[data-testid="talk-unsent"]')
  .waitFor({ state: "detached", timeout: 120_000 });
note("sent by itself, with no press of send");
await p.getByText("We deliver").waitFor({ timeout: 180_000 });
note(`answered; still typed: ${await box.inputValue()}`);
await shot("15-back-and-answered");
await browser.close();
stop();
process.exit(0);
