// The database stopped and started under a running host: the process
// lives, says so loudly, and connects again by itself. A real
// PostgreSQL; skipped where none is installed.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, test } from "vitest";

const LIB = "/usr/lib/postgresql";
const bin = fs.existsSync(LIB) ? fs.readdirSync(LIB)
  .map((v) => path.join(LIB, v, "bin"))
  .find((d) => fs.existsSync(path.join(d, "pg_ctl"))) : undefined;
const root = process.getuid?.() === 0;

/** A PostgreSQL tool; the server refuses to run as the superuser. */
function pg(tool: string, args: string[]) {
  const cmd = path.join(bin!, tool);
  const r = root
    ? spawnSync("runuser", ["-u", "postgres", "--", cmd, ...args],
      { stdio: "ignore" })
    : spawnSync(cmd, args, { stdio: "ignore" });
  if (r.status !== 0) throw new Error(`${tool} ${args.join(" ")}`);
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const PORT = 20000 + (process.pid % 20000);

describe.skipIf(!bin)("a database restart under a host", () => {
  let dir = "";
  const data = () => path.join(dir, "data");
  const start = () => pg("pg_ctl", ["-D", data(), "-w", "-l",
    path.join(dir, "log"), "-o", `-p ${PORT} -k ${dir}`, "start"]);
  const stop = () => pg("pg_ctl", ["-D", data(), "-w", "-m", "immediate",
    "stop"]);
  afterAll(() => {
    if (!dir) return;
    try { stop(); } catch { /* already down */ }
    fs.rmSync(dir, { recursive: true, force: true });
  });

  test("the process lives, logs it and connects again", async () => {
    dir = fs.mkdtempSync("/var/tmp/pg-restart-");
    if (root) spawnSync("chown", ["postgres", dir]);
    pg("initdb", ["-D", data(), "-U", "postgres", "--auth=trust"]);
    start();
    const url = `postgresql://postgres@127.0.0.1:${PORT}/postgres`;
    const child = spawn(process.execPath, ["--import", "tsx",
      path.join(__dirname, "pg-restart-child.ts"), url]);
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const until = async (says: () => boolean, what: string) => {
      for (let i = 0; i < 200 && !says(); i++) await sleep(100);
      if (!says()) throw new Error(`${what}\n${out}\n${err.slice(-1500)}`);
    };
    try {
      await until(() => out.includes("up"), "never connected");
      stop();
      await sleep(4000);
      expect(child.exitCode, err.slice(-1500)).toBeNull();
      expect(out).toContain("tx failed");
      const before = out.length;
      start();
      await until(() => out.slice(before).includes("ok"),
        "did not connect again");
      expect(child.exitCode).toBeNull();
      expect(err).toContain("[database] connection lost");
    } finally {
      child.kill("SIGKILL");
    }
  }, 120_000);
});
