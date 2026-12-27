// The application's servers under test: started, stopped, looked at.
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { DB_URL, q, sleep, tree, W } from "./env.mjs";

export const CONF = { name: "reader", database: { urlEnv: "DATABASE_URL",
  isolation: true }, notifier: { kind: "off" } };
fs.writeFileSync(`${W}/a.json`, JSON.stringify(CONF));
fs.writeFileSync(`${W}/b.json`, JSON.stringify({ ...CONF,
  health: { appPort: 3011, workerPort: 3012 } }));
export const env = (conf, port) => ({ PATH: `${path.dirname(process.execPath)}:`
  + "/usr/bin:/bin", HOME: W, DATABASE_URL: DB_URL,
MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4),
MARKETING_HOST_CONFIG: conf, MARKETING_CHAT: "on", NODE_ENV: "production",
MARKETING_HOST: "prod", MF_JOBS_ROOT: `${W}/jobs`,
ANTHROPIC_BASE_URL: "http://127.0.0.1:54111",
ANTHROPIC_API_KEY: "sk-local-script",
CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
SUPABASE_URL: "http://127.0.0.1:54999", SUPABASE_ANON_KEY: "local-test-key",
MARKETING_OPERATOR_EMAILS: "op@local.test",
MARKETING_APP_COMMAND: "cd ../../apps/web && NODE_OPTIONS=--import=tsx "
  + `exec node_modules/.bin/next start -p ${port}` });
export const live = new Set();
const up = async (u) => { try { await fetch(u); return true; } catch {
  return false; } };
export async function start(conf = "a", port = 3111, hp = 3001) {
  q("delete from host_kv where area='limits'");
  const out = fs.openSync(`${W}/app-${conf}.log`, "a");
  const p = spawn("sh", ["packages/host-prod/deploy/start.sh"], { cwd: tree,
    env: env(`${W}/${conf}.json`, port), detached: true,
    stdio: ["ignore", out, out] });
  live.add(p);
  for (let i = 0; i < 90; i += 1) {
    await sleep(1000);
    if (await up(`http://127.0.0.1:${port}/marketing/sign-in`)
      && await up(`http://127.0.0.1:${hp}/health`)) return p;
  }
  throw new Error(`no server on ${port}: see ${W}/app-${conf}.log`);
}
export async function end(p, sig) {
  try { process.kill(-p.pid, sig); } catch { /* gone */ }
  for (let i = 0; i < 40; i += 1) {
    try { process.kill(-p.pid, 0); } catch { live.delete(p); return i; }
    await sleep(1000);
  }
  process.kill(-p.pid, "SIGKILL"); live.delete(p); return -1;
}
export const health = async (hp = 3001) => { const t = Date.now();
  try { const r = await fetch(`http://127.0.0.1:${hp}/health`,
    { signal: AbortSignal.timeout(10_000) });
  return { code: r.status, ms: Date.now() - t }; } catch {
    return { code: 0, ms: Date.now() - t }; } };
export const locks = () => fs.existsSync(`${W}/jobs`) ? fs.readdirSync(
  `${W}/jobs`,
  { recursive: true }).map(String).filter((f) => f.endsWith(".lock")) : [];

/** A server left over from another run would answer for the new one. */
export async function portsFree(ports) {
  for (const port of ports) {
    await new Promise((done, fail) => {
      const s = net.createServer().once("error", () => fail(new Error(
        `port ${port} is taken: stop what holds it first`)));
      s.listen(port, "0.0.0.0", () => s.close(done));
    });
  }
}
