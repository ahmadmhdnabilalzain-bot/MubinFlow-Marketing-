// The client delay-line scan, one command: node tools/lines-scan.mjs
// Stand-ins only. Runs the rig in its four modes (a seat that refuses,
// says nothing, fails; a client who never confirms) and the healthy social
// test, prints every queued line and the delay lines per mode and service.
import { spawn } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const ENV = { ...process.env, ANTHROPIC_BASE_URL: "http://127.0.0.1:9",
  NO_PROXY: "127.0.0.1", TALK_CLOCK: "1", ZZ_SETUP: "1" };

/** One test run in its package; resolves to its output and exit code. */
function run(pkg, pattern, env) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", pattern,
      "--testTimeout=900000"], { cwd: path.join(ROOT, "packages", pkg),
      env: { ...ENV, ...env } });
    let out = "";
    p.stdout.on("data", (b) => { out += b; });
    p.stderr.on("data", (b) => { out += b; });
    p.on("close", (code) => done({ out, code }));
  });
}

const modes = ["cannot", "silent", "fault", "client"];
const runs = await Promise.all([
  ...modes.map((m) => run("host-prod", "lines-rig", { ZZ_MODE: m })),
  run("worker-service", "lines-rig-social", {})]);
const names = [...modes, "healthy-social"];
runs.forEach((r, i) => {
  const lines = r.out.split("\n").filter((l) => l.startsWith("LINE "));
  console.log(`== ${names[i]} (exit ${r.code})`);
  console.log(lines.join("\n"));
  const count = {};
  for (const l of lines.filter((x) => x.includes("| delay |"))) {
    const service = l.split(" ")[2];
    count[service] = (count[service] ?? 0) + 1;
  }
  console.log(`delay lines: ${JSON.stringify(count)}`);
  if (r.code) console.log(r.out.slice(-3000));
});
process.exitCode = runs.some((r) => r.code) ? 1 : 0;
