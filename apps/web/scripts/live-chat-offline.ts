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
      MARKETING_BASE_PATH: "", MARKETING_CHAT_STANDIN: "1",
      MARKETING_CHAT_STANDIN_SECONDS: "20" } });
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
/** The dev host forgets its sessions at a restart: the client signs in
 * again, and what waits on the device goes after it. */
async function backIn() {
  await p.waitForURL(/sign-in/, { timeout: 30_000 }).then(async () => {
    note("the restart signed the client out; signing in again");
    await signInAs(p, url, "owner");
    await again();
  }, () => note("still signed in"));
}
/** Opens the chat afresh; a move the page was already making, to sign
 * in, may cut the first try short. */
async function again() {
  for (let left = 3; ; left -= 1) {
    try {
      await p.goto(`${url}/client/chat?lang=en`,
        { timeout: 180_000, waitUntil: "networkidle" });
      return;
    } catch (e) {
      if (left === 1) throw e;
      console.warn("opening again", e);
      await new Promise((r) => setTimeout(r, 2_000));
    }
  }
}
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
await backIn();
await p.locator('[data-testid="talk-unsent"]')
  .waitFor({ state: "detached", timeout: 120_000 });
note("sent by itself, with no press of send");
await p.getByText("We deliver").waitFor({ timeout: 180_000 });
note(`answered; still typed: ${await box.inputValue()}`);
await shot("15-back-and-answered");

// the team's question and a file, sent with the server gone
const question = p.getByTestId("question");
const attach = p.locator("details")
  .filter({ has: p.locator('input[type="file"]') }).first();
await attach.locator("summary").click();
stop();
note("server KILLED again");
await question.locator("textarea").fill("Licence 123, invented");
await question.locator("button[type=submit]").click();
await attach.locator('input[type="file"]').setInputFiles({ name: "menu.txt",
  mimeType: "text/plain", buffer: Buffer.from("honey cake, date cake") });
await attach.locator("button[type=submit]").click();
await p.getByTestId("kept-unsent").nth(1).waitFor({ timeout: 30_000 });
note("the screen keeps the answer and the file");
await shot("16-offline-question-and-file");
// a reload with no server shows the browser's own page; what waits is
// on the device and goes when the page is open again
await start();
note("server up");
await again();
await backIn();
await p.getByTestId("kept-unsent").first()
  .waitFor({ state: "detached", timeout: 180_000 });
await p.waitForLoadState("networkidle");
note(`sent by itself; the next question: ${
  (await p.getByTestId("question").innerText()).split("\n")[1]}`);

// the server killed in the middle of a turn
await box.fill("We also make honey cake, see https://example.com/");
await p.locator('[data-testid="talk-send"]').click();
await new Promise((r) => setTimeout(r, 6_000));
stop();
note("server KILLED mid-turn");
await start();
note("server up");
await again();
await backIn();
for (let i = 0; i < 240; i += 1) {
  const v = await (await p.request.get(
    `${url}/client/talk?talk=website`)).json() as { busy: boolean };
  if (!v.busy) break;
  await new Promise((r) => setTimeout(r, 2_000));
}
await again();
note(`turn taken up after the kill; the words are on the record: ${
  await p.getByText("We also make honey cake").count()}`);
await shot("17-after-mid-turn-kill");

// the confirm box, with the server gone
const word = p.locator('input[name="text"][maxlength="40"]');
stop();
note("server KILLED once more");
await word.fill("yes");
await p.getByTestId("confirm").click();
await p.getByTestId("kept-unsent").waitFor({ timeout: 30_000 });
note("the screen keeps the confirming word");
await shot("18-offline-confirm");
await start();
note("server up");
await again();
await backIn();
await p.getByTestId("hand-over").waitFor({ timeout: 180_000 });
note("confirmed by itself, with no second press");
await shot("19-confirmed");
await browser.close();
stop();
process.exit(0);
