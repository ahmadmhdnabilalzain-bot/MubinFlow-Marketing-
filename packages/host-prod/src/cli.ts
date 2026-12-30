// The commands: `migrate`, `app` and `worker`, each with one
// configuration file (the argument, or MARKETING_HOST_CONFIG). Nothing
// here deploys anything.
import { readFileSync } from "node:fs";
import { parseConfig } from "./config";
import { hostPayOpenRefusal, hostPayRefusal } from "./pay-start-check";
import { checkSettings } from "./settings-check";
import { renamedSettingNotes }
  from "../../../tools/lib/renamed-settings.mjs";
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
// a replaced setting name is said before anything else can end the start
for (const note of renamedSettingNotes(process.env)) console.warn(note);
// every setting that is missing, in one message, before anything is taken
const settings = checkSettings(config, process.env);
if (!settings.ok) { console.error(settings.message); process.exit(2); }
if (cmd !== "migrate") console.warn(settings.message);
// payments on in production: no start without Stripe to take the money
const noPay = cmd === "migrate" ? null
  : hostPayRefusal(config, process.env);
if (noPay) { console.error(noPay); process.exit(2); }
<<<<<<< HEAD
// say once, at start, whether the knowledge reranker is on (W-RETRIEVAL)
let search: { ok: boolean; note: string } | undefined;
if (cmd !== "migrate") {
  const { startupCheck } = await import(
    "../../../tools/lib/rerank-client.mjs");
  const { denseStartupCheck } = await import(
    "../../../tools/lib/hybrid.mjs");
  // the index is at the repository root, not where pnpm runs us
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  await startupCheck(); denseStartupCheck({ root });
  const { searchHealth } = await import(
    "../../../tools/lib/search-health.mjs");
  search = searchHealth(root);
  if (!search.ok) console.warn(`[retrieval] ${search.note}`);
  const { adsGoingLive } = await import("./ads-missing-doors");
  const { ADS_WIRED_DOORS } = await import("./ads-accounts");
  const dark = adsGoingLive(ADS_WIRED_DOORS);
  if (dark) console.warn(dark);
}
||||||| merged common ancestors
// say once, at start, whether the knowledge reranker is on (W-RETRIEVAL)
let search: { ok: boolean; note: string } | undefined;
if (cmd !== "migrate") {
  const { startupCheck } = await import(
    "../../../tools/lib/rerank-client.mjs");
  const { denseStartupCheck } = await import(
    "../../../tools/lib/hybrid.mjs");
  // the index is at the repository root, not where pnpm runs us
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  await startupCheck(); denseStartupCheck({ root });
  const { searchHealth } = await import(
    "../../../tools/lib/search-health.mjs");
  search = searchHealth(root);
  if (!search.ok) console.warn(`[retrieval] ${search.note}`);
}
=======
>>>>>>> origin/claude/w-fourth-join
const stop = new AbortController();
for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => stop.abort());
}

if (cmd === "migrate") {
  const { migrateAll } = await import("./migrate");
  const { connectPg } = await import("@payroll/marketing-host-pg");
  const url = process.env[config.database.urlEnv]!;
  const db = await connectPg(url, { max: 2 });
  console.log(JSON.stringify(await migrateAll(db,
    { isolation: config.database.isolation })));
  await db.close();
  process.exit(0);
}

const { buildHost } = await import("./build");
const { startWebChild } = await import("./web-child");
const { startHealth } = await import("./serve");
const { serveWorker } = await import("./worker");
const { serveRunner } = await import("./runner");
const { serveBackground } = await import("./background");
const { hostId } = await import("./host-id");
const { wiringOf } = await import("./runner-wiring");
const { machinesOf, orderStarter } = await import("./order-machines");
const { startArabicTools, toolsHold, TOOL_SERVICES } = await import(
  "./outside-tools");
// nothing is taken before LanguageTool answers
const arabic = await startArabicTools();
const built = await buildHost(config, { migrate: false });
if (!built.ok) { console.error(built.message); process.exit(1); }
const host = built.host;
const shut = await hostPayOpenRefusal(host, process.env);
if (shut) { console.error(shut); process.exit(1); }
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
  hostId(cmd!))));
const ticker = (id: string) => serveRunner(host, stop.signal, { id,
  wiring, log: (l) => console.log(l) });
const stopped: string[] = [];
const health = await startHealth(host, port, cmd!, stopped);
console.log(`${cmd} up; health on :${health.port}`);
let web: ReturnType<typeof startWebChild> | undefined;
if (cmd === "app") {
  const run = process.env.MARKETING_APP_COMMAND;
  if (run) {
    web = startWebChild(run, { ...process.env, MARKETING_HOST: "prod",
      MARKETING_HOST_CONFIG: path });
    web.child.on("exit", () => stop.abort());
  }
  // the runner and the worker start with the app's host: nothing that is
  // timed may wait for a person, or for a second process to be set up
  const tick = serveBackground(host, stop.signal, { wiring,
    id: hostId("app"), log: (l) => console.log(l),
    stopped: (name) => stopped.push(name) });
  await new Promise<void>((done) => stop.signal.addEventListener("abort",
    () => done(), { once: true }));
  web?.stop();
  await tick;
} else if (cmd === "runner") {
  await ticker(hostId("runner"));
} else {
  await serveWorker(host, stop.signal,
    { wiring, log: (l) => console.log(l) });
}
await health.close();
await host.close();
await arabic.stop();
