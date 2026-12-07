// The commands: `migrate`, `app` and `worker`, each with one
// configuration file (the argument, or MARKETING_HOST_CONFIG). Nothing
// here deploys anything.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { buildHost } from "./build";
import { parseConfig } from "./config";
import { migrateAll } from "./migrate";
import { startHealth } from "./serve";
import { serveWorker } from "./worker";
import { connectPg } from "@payroll/marketing-host-pg";

const [cmd, file] = process.argv.slice(2);
const path = file ?? process.env.MARKETING_HOST_CONFIG;
if (!["migrate", "app", "worker"].includes(cmd ?? "") || !path) {
  console.error("usage: marketing-host <migrate|app|worker> <config.json>");
  process.exit(2);
}
const parsed = parseConfig(JSON.parse(readFileSync(path, "utf8")));
if (!parsed.ok) { console.error(`configuration: ${parsed.message}`);
  process.exit(2); }
const config = parsed.config;
const stop = new AbortController();
for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => stop.abort());
}

if (cmd === "migrate") {
  const url = process.env[config.database.urlEnv];
  if (!url) { console.error(`${config.database.urlEnv} is not set`);
    process.exit(2); }
  const db = await connectPg(url, { max: 2 });
  console.log(JSON.stringify(await migrateAll(db,
    { isolation: config.database.isolation })));
  await db.close();
  process.exit(0);
}

const built = await buildHost(config, { migrate: false });
if (!built.ok) { console.error(built.message); process.exit(1); }
const host = built.host;
const port = cmd === "app" ? config.health.appPort
  : config.health.workerPort;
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
  await new Promise<void>((done) => stop.signal.addEventListener("abort",
    () => done(), { once: true }));
  child?.kill("SIGTERM");
} else {
  await serveWorker(host, stop.signal, { log: (l) => console.log(l) });
}
await health.close();
await host.close();
