// The live run of the client's launch screens (LEDGER 4kg): the local
// app, the real order port and a stand-in Cloudflare. A client gives
// access, approves, sees the domain steps; the launch reads the access.
// A development server in this process (no build step).
// Run:  node --import tsx scripts/launch-screens-run.ts <out-folder>
import fs from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { ORIGIN } from
  "../../../packages/site-deploy/tests/launch-site";
import { launchWorld } from "./launch-screens-world";
import { browse } from "./launch-screens-shots";

const PORT = 3147;
const URL_ = `http://localhost:${PORT}`;
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const TOKEN = "cf-demo-token-live-run-Zx81kQ";
const out = path.resolve(process.argv[2] ?? "launch-screens");
const lines: string[] = [], logged: string[] = [];
const say = (s: string) => { lines.push(s); process.stdout.write(`${s}\n`); };
for (const s of ["stdout", "stderr"] as const) {
  const write = process[s].write.bind(process[s]);
  process[s].write = ((c: unknown, ...a: unknown[]) => {
    logged.push(String(c));
    return (write as (...x: unknown[]) => boolean)(c, ...a);
  }) as typeof process.stdout.write;
}

async function serve() {
  const next = (await import("next")).default;
  const app = next({ dev: true, port: PORT, dir: process.cwd() });
  await app.prepare();
  const handle = app.getRequestHandler();
  const server = createServer((q, r) => { void handle(q, r); });
  await new Promise<void>((ok) => server.listen(PORT, ok));
  return () => { server.close(); void app.close(); };
}

const leaks = (where: string, text: string) =>
  say(`token in ${where}: ${text.includes(TOKEN)}`);
const onDisk = (dir: string): string => fs.readdirSync(dir).map((f) =>
  path.join(dir, f)).map((f) => fs.statSync(f).isDirectory() ? onDisk(f)
  : fs.readFileSync(f, "latin1")).join("\n");

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const w = await launchWorld();
  const stop = await serve();
  const b = await browse(URL_, w.job, out);
  const owner = w.owner.session;
  const { ctx, page } = await b.open(owner);
  const has = (id: string) => page.locator(`[data-testid=${id}]`);
  const state = async (label: string) => {
    await b.go(page, "en");
    const d = has("domain-state");
    say(`${label}: domain ${await d.count()
      ? await d.getAttribute("data-state")
      : await has("domain-early").getAttribute("data-early")}; access `
      + `${await has("access-held").count() ? "held" : "not held"}`);
  };
  const give = async (token: string) => {
    await page.fill("input[name=accountId]", ACCOUNT);
    await page.fill("input[name=token]", token);
    await page.click("[data-testid=access-form] button[type=submit]");
    await has("access-outcome").waitFor();
    say(`access answer: ${await has("access-outcome")
      .getAttribute("data-code")}`);
  };

  await b.go(page, "en");
  await page.selectOption("select[name=host]", "cloudflare");
  await page.fill("input[name=registrar]", "Demo Names");
  await page.fill("input[name=domain]", "demo.example");
  await page.locator("form:has(select[name=host]) button").click();
  await has("hosting-done").waitFor();
  await state("1 hosting named");
  await b.shoot(owner, "1-ask");

  await b.go(page, "en");
  w.cf.deny.paths.add("/d1");
  await give(TOKEN);
  w.cf.deny.paths.clear();
  await b.shoot(owner, "2-missing-right",
    "&la=scope-too-narrow&rights=d1");
  await state("2 refused token");

  await give(TOKEN);
  await state("3 access given");
  await b.go(page, "en");
  await page.click("[data-testid=approval] button[type=submit]");
  await has("approved").waitFor();
  await state("4 approved");
  await b.shoot(owner, "3-held");

  const before = w.cf.calls.length;
  say(`tick: ${await w.tick()}`);
  say(`tick: ${await w.tick()}`);
  say(`order file: hostAccess ${JSON.stringify(
    Object.keys(w.read().hostAccess ?? {}))}`);
  say(`calls on the client's account: ${w.cf.calls.slice(before)
    .filter((c) => c.includes(`/accounts/${ACCOUNT}/`)).length}`);
  await state("5 first launch run");
  await b.shoot(owner, "4-waiting");

  w.cf.dns.add("www.demo.example");
  w.cf.fail.on = (r) => r.method === "POST"
    && r.url.includes("/deployments") && r.url.includes(ACCOUNT);
  say(`tick: ${await w.tick()}`);
  await state("6 record seen, not yet live");
  await b.shoot(owner, "5-seen");
  w.cf.fail.on = undefined;
  say(`tick: ${await w.tick()}`);
  await state("7 after the next run");
  await w.cf.tick();
  say(`tick: ${await w.tick()}`);
  await state("8 after the hourly job");
  await b.shoot(owner, "6-live");

  const other = w.kit.signIn({ key: "x", client: "other-florist",
    signer: { userId: "u-x", name: "Other", role: "client-owner" } });
  if (!other.ok) throw new Error(other.message);
  const x = await b.open(other.session);
  const res = await x.page.goto(`${URL_}/client/job/${w.job}?lang=en`);
  say(`another client opens the page: status ${res?.status()}, access `
    + `card ${await x.page.locator("[data-testid=host-access]").count()}, `
    + `domain named ${(await x.page.locator("main").innerText())
      .includes("demo.example")}`);
  await x.ctx.close();

  await b.go(page, "en");
  await page.click("[data-testid=access-remove] summary");
  await page.click("[data-testid=access-remove] button[type=submit]");
  await has("access-removed").waitFor();
  await state("9 access removed");
  await b.shoot(owner, "7-removed", "&la=removed");
  say(`tick: ${await w.tick()}`);
  say(`order file keeps hostAccess: ${"hostAccess" in w.read()}`);

  for (const s of b.shots) say(s);
  say(`live address: ${ORIGIN}; mail sent: ${w.cf.mailed.length}`);
  leaks("any page or response", b.seen.join("\n") + await page.content());
  leaks("the order file", fs.readFileSync(w.file, "utf8"));
  leaks("the store on disk",
    onDisk(process.env["MARKETING_RUN_FOLDER"]!));
  leaks("the process log", logged.join(""));
  leaks("team notices", w.told.join("\n"));
  await ctx.close();
  await b.close();
  stop();
  fs.writeFileSync(path.join(out, "run.txt"), [
    "Client launch screens, live run. Stand-in Cloudflare; no account,",
    "deploy, mail or paid call. The build and its quality verdict are",
    "seeded; hosting, access, approval and removal are done on the page.",
    "Command, in apps/web:",
    "  node --import tsx scripts/launch-screens-run.ts <this folder>", "",
    ...lines.map((l) => l.replace(/.{78}(?=.)/g, "$&\n    ")), ""]
    .join("\n"));
  process.exit(0);
}

void main().catch((e) => { console.error(e); process.exit(1); });
