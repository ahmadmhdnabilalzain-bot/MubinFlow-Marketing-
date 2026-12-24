// An agent that never answers, on the real application (LEDGER 5bz):
// each turn is stopped after three silent minutes and tried again, the
// third time the client reads one honest line, and the next try
// answers. Usage: tsx scripts/live-chat-hang.ts <out-folder>
import { spawn } from "node:child_process";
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
const server = spawn("npx", ["next", "dev", "-p", String(port)], {
  cwd: WEB, detached: true,
  stdio: ["ignore", openSync(path.join(out, "server.log"), "a"),
    openSync(path.join(out, "server.log"), "a")],
  env: { ...process.env, NODE_OPTIONS: "--import tsx",
    MARKETING_DEV_SIGNIN: "1", MARKETING_BASE_PATH: "",
    MARKETING_CHAT_STANDIN: "1", MARKETING_CHAT_STANDIN_HANG: "3" } });
const stop = () => {
  if (server.pid !== undefined && server.exitCode === null) {
    process.kill(-server.pid, "SIGKILL");
  }
};
process.on("exit", stop);
const t0 = Date.now();
const said: string[] = [];
const log = (s: string) => {
  const line = `[${((Date.now() - t0) / 1000).toFixed(0)}s] ${s}`;
  said.push(line);
  console.log(line);
  writeFileSync(path.join(out, "hang.txt"), `${said.join("\n")}\n`);
};

let up = false;
for (let i = 0; i < 480 && !up; i += 1) {
  up = await fetch(`${url}/sign-in`).then((r) => r.ok, () => false);
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) throw new Error("the application did not start");
const browser = await chromium.launch();
const p = await (await browser.newContext({
  viewport: { width: 390, height: 844 } })).newPage();
await signInAs(p, url, "owner");
await p.goto(`${url}/client/chat?lang=en`,
  { timeout: 180_000, waitUntil: "networkidle" });
await p.getByRole("button", { name: /start/i }).click();
await p.waitForSelector('[data-testid="reply"]', { timeout: 90_000 });
await p.locator('[data-testid="live-talk"] textarea')
  .fill("We are a family bakery in Dubai, like https://example.com/");
await p.locator('[data-testid="talk-send"]').click();
log("sent to an agent that will not answer three times");
const shot = async (name: string) => {
  await p.screenshot({ path: path.join(out, `${name}.png`),
    fullPage: true });
  log(`picture ${name}: ${(await p.locator('[data-testid="live-talk"]')
    .innerText()).replace(/\n+/g, " | ")}`);
};
await p.getByText("Our fault").waitFor({ timeout: 900_000 });
await shot("12-hung-three-times-honest-line");
await p.getByText("We deliver").waitFor({ timeout: 600_000 });
await p.waitForTimeout(3_000);
await shot("13-hung-then-answered");
log(`main:\n${await p.locator("main").innerText()}`);
await browser.close();
stop();
process.exit(0);
