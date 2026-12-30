// A host that dies takes its web child with it, and says so by its exit.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const alive = (pid: number) => {
  try { process.kill(pid, 0); } catch { return false; }
  // a dead process nobody has collected yet is dead
  if (!fs.existsSync("/proc/self/stat")) return true;
  try {
    return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, "utf8"));
  } catch { return false; } // collected since the look above
};

test("a crash of the host ends its web child, non-zero", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "web-child-"));
  const pid = path.join(dir, "pid");
  const host = path.join(dir, "host.mts");
  const from = path.join(__dirname, "../src/web-child.ts");
  // the command runs a second process under its shell, as a server does
  fs.writeFileSync(host, `
    import fs from "node:fs";
    import { startWebChild } from ${JSON.stringify(from)};
    startWebChild("sleep 60 & echo $! > ${pid}; wait", process.env);
    setInterval(() => {
      if (fs.existsSync("${pid}") && fs.statSync("${pid}").size) {
        throw new Error("the host dies");
      }
    }, 50);
  `);
  const r = spawnSync(process.execPath, ["--import", "tsx", host],
    { cwd: path.join(__dirname, ".."), stdio: "ignore", timeout: 30_000 });
  expect(r.status).not.toBe(0);
  expect(r.status).not.toBeNull();
  const web = Number(fs.readFileSync(pid, "utf8"));
  for (let i = 0; i < 50 && alive(web); i++) await sleep(100);
  expect(alive(web)).toBe(false);
  fs.rmSync(dir, { recursive: true, force: true });
}, 60_000);

test("a host killed outright leaves no web child on its port", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "web-orphan-"));
  const pid = path.join(dir, "pid");
  const host = path.join(dir, "host.mts");
  const from = path.join(__dirname, "../src/web-child.ts");
  // the command runs a second process under its shell, as a server does
  fs.writeFileSync(host, `
    import fs from "node:fs";
    import { startWebChild } from ${JSON.stringify(from)};
    startWebChild("sleep 60 & echo $! > ${pid}; wait", process.env);
    setInterval(() => {
      if (fs.existsSync("${pid}") && fs.statSync("${pid}").size) {
        process.kill(process.pid, "SIGKILL");
      }
    }, 50);
  `);
  const r = spawnSync(process.execPath, ["--import", "tsx", host],
    { cwd: path.join(__dirname, ".."), stdio: "ignore", timeout: 30_000 });
  expect(r.signal).toBe("SIGKILL");
  const web = Number(fs.readFileSync(pid, "utf8"));
  for (let i = 0; i < 50 && alive(web); i++) await sleep(100);
  expect(alive(web)).toBe(false);
  fs.rmSync(dir, { recursive: true, force: true });
}, 60_000);
