// A production run: `next build`, then `next start`, with the
// development form off (and once with it asked for, which production
// refuses).
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { makeRun } from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
const DIST = ".next-prod-test";
let folder: string;
const kids: ChildProcess[] = [];

async function start(port: number, env: Record<string, string>) {
  const c = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEB, stdio: "ignore", detached: true, env: {
      ...process.env, NEXT_DIST_DIR: DIST, NODE_ENV: "production",
      NODE_OPTIONS: "--import tsx", MARKETING_RUN_FOLDER: folder,
      MARKETING_BASE_PATH: "", ...env } });
  kids.push(c);
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(`http://localhost:${port}/robots.txt`)).ok) break; }
    catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return `http://localhost:${port}`;
}

beforeAll(() => {
  folder = makeRun();
  const b = spawnSync("npx", ["next", "build"], { cwd: WEB,
    encoding: "utf8", env: { ...process.env, NEXT_DIST_DIR: DIST,
      NODE_ENV: "production", NODE_OPTIONS: "--import tsx",
      MARKETING_BASE_PATH: "" } });
  if (b.status !== 0) throw new Error(b.stdout + b.stderr);
}, 300_000);
afterAll(() => {
  for (const k of kids) {
    try { process.kill(-(k.pid as number), "SIGTERM"); } catch { /* gone */ }
  }
  spawnSync("rm", ["-rf", path.join(WEB, DIST)]);
});

describe("a production run", () => {
  it("says sign-in is not yet connected when the dev form is off",
    async () => {
      const url = await start(3131, {});
      const html = await (await fetch(`${url}/sign-in`)).text();
      expect(html).toContain("Sign-in is not yet connected");
      expect(html).not.toContain('name="person"');
      const r = await fetch(`${url}/operator`, { redirect: "manual" });
      expect(r.status).toBeGreaterThanOrEqual(300);
      expect(r.status).toBeLessThan(400);
      expect(r.headers.get("location")).toContain("/sign-in");
      const csp = r.headers.get("content-security-policy") ?? "";
      expect(csp).toMatch(/nonce-/);
      expect(csp).not.toContain("unsafe-eval");
      const s = await fetch(`${url}/sign-in`);
      expect(s.headers.get("strict-transport-security")).toContain("max-age");
      expect(/<script[^>]*nonce=/.test(html)).toBe(true);
    }, 120_000);

  it("refuses the development form even when it is asked for",
    async () => {
      const url = await start(3132, { MARKETING_DEV_SIGNIN: "1" });
      const html = await (await fetch(`${url}/sign-in`)).text();
      expect(html).toContain("refused in production");
      expect(html).not.toContain('name="person"');
    }, 120_000);
});
