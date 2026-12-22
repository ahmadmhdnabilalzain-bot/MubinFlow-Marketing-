// The commands: `migrate`, `app` and `worker`, each with one
// configuration file (the argument, or MARKETING_HOST_CONFIG). Nothing
// here deploys anything.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseConfig } from "./config";
// The rest of the host is loaded only by the commands that run it, so
// `migrate` stays small enough for a 512 MB machine (W-STAGING).

const [cmd, file] = process.argv.slice(2);
const path = file ?? process.env.MARKETING_HOST_CONFIG;
if (!["migrate", "app", "worker", "runner"].includes(cmd ?? "") || !path) {
  console.error("usage: marketing-host "
    + "<migrate|app|worker|runner> <config.json>");
  process.exit(2);
}
const parsed = parseConfig(JSON.parse(readFileSync(path, "utf8")));
if (!parsed.ok) { console.error(`configuration: ${parsed.message}`);
  process.exit(2); }
const config = parsed.config;
// say once, at start, whether the knowledge reranker is on (W-RETRIEVAL)
if (cmd !== "migrate") {
  const { startupCheck } = await import(
    "../../../tools/lib/rerank-client.mjs");
  const { denseStartupCheck } = await import(
    "../../../tools/lib/hybrid.mjs");
  // the index is at the repository root, not where pnpm runs us
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  await startupCheck(); denseStartupCheck({ root });
}
const stop = new AbortController();
for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => stop.abort());
}

if (cmd === "migrate") {
  const { migrateAll } = await import("./migrate");
  const { connectPg } = await import("@payroll/marketing-host-pg");
  const url = process.env[config.database.urlEnv];
  if (!url) { console.error(`${config.database.urlEnv} is not set`);
    process.exit(2); }
  const db = await connectPg(url, { max: 2 });
  console.log(JSON.stringify(await migrateAll(db,
    { isolation: config.database.isolation })));
  await db.close();
  process.exit(0);
}

const { buildHost } = await import("./build");
const { startHealth } = await import("./serve");
const { serveWorker } = await import("./worker");
const { serveRunner } = await import("./runner");
const { wiringOf } = await import("./runner-wiring");
const { machinesOf, orderStarter } = await import("./order-machines");
const { startArabicTools, toolsHold, TOOL_SERVICES } = await import(
  "./outside-tools");
// nothing is taken before LanguageTool answers
const arabic = await startArabicTools();
const built = await buildHost(config, { migrate: false });
if (!built.ok) { console.error(built.message); process.exit(1); }
const host = built.host;
// every missing tool is said at start, by name, with what waits for it
for (const service of TOOL_SERVICES) {
  const lacking = await toolsHold(host, service);
  if (lacking) console.warn(lacking);
}
const port = cmd === "app" ? config.health.appPort
  : config.health.workerPort;
const wiring = await wiringOf(host);
// the order machines: a verified payment's unit reaches them here
host.useStartOrder(orderStarter(host, await machinesOf(host, wiring,
  `${cmd}-${process.pid}`)));
const ticker = (id: string) => serveRunner(host, stop.signal, { id,
  wiring, log: (l) => console.log(l) });
const health = await startHealth(host, port, cmd!);
console.log(`${cmd} up; health on :${health.port}`);
let child: ReturnType<typeof spawn> | undefined;
if (cmd === "app") {
  const run = process.env.MARKETING_APP_COMMAND;
  if (run) {
    child = spawn(run, { shell: true, stdio: "inherit",
      env: { ...process.env, MARKETING_HOST: "prod",
        MARKETING_HOST_CONFIG: path } });
    child.on("exit", () => stop.abort());
  }
  // the runner starts with the app's host: the clock's work needs no one
  const tick = process.env.MARKETING_RUNNER === "off" ? undefined
    : ticker(`app-${process.pid}`);
  await new Promise<void>((done) => stop.signal.addEventListener("abort",
    () => done(), { once: true }));
  child?.kill("SIGTERM");
  await tick;
} else if (cmd === "runner") {
  await ticker(`runner-${process.pid}`);
} else {
  await serveWorker(host, stop.signal, { log: (l) => console.log(l) });
}
await health.close();
await host.close();
await arabic.stop();
