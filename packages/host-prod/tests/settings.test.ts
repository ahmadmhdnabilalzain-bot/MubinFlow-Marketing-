// One message names every missing setting before the host takes work;
// the list covers what the code reads, and the page lists it all.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config";
import { checkSettings } from "../src/settings-check";
import { DOC, renderSettingsDoc } from "../src/settings-doc";
import { SETTINGS } from "../src/settings-list";

const config = (raw: object = {}) => {
  const r = parseConfig(raw);
  if (!r.ok) throw new Error(r.message);
  return r.config;
};
const PROD = { MARKETING_OUTSIDE_TOOLS: "required" };

describe("the start-up check of the settings", () => {
  it("names every required one at once on a production host", () => {
    const r = checkSettings(config(), PROD);
    expect(r.ok).toBe(false);
    expect(r.required).toEqual(["DATABASE_URL", "MF_JOBS_ROOT",
      "MARKETING_SECRETS_KEY", "MARKETING_ORDERS_DIR"]);
    for (const n of r.required) expect(r.message).toContain(n);
    expect(r.message).toMatch(/VAPID_PUBLIC_KEY.*push is off/);
  });
  it("needs the database and the jobs folder elsewhere", () => {
    const r = checkSettings(config(), { DATABASE_URL: "postgres://s3cret" });
    expect(r.required).toEqual(["MF_JOBS_ROOT"]);
    expect(r.message).toMatch(/MF_JOBS_ROOT.*every chat turn is refused/);
    expect(r.message).not.toContain("s3cret");
  });
  it("needs only those two, and prints no value", () => {
    const r = checkSettings(config(), { DATABASE_URL: "postgres://s3cret",
      MF_JOBS_ROOT: "/srv/jobs" });
    expect(r.ok).toBe(true);
    expect(r.optional).toContain("MARKETING_ORDERS_DIR");
    expect(r.message).not.toContain("s3cret");
  });
  it("refuses a jobs folder that is not an absolute path", () => {
    const r = checkSettings(config(), { DATABASE_URL: "postgres://x",
      MF_JOBS_ROOT: "jobs" });
    expect(r.ok).toBe(false);
    expect(r.required).toEqual(["MF_JOBS_ROOT"]);
    expect(r.message).toMatch(/MF_JOBS_ROOT.*absolute path/);
  });
  it("uses the variables the configuration names", () => {
    const c = config({ database: { urlEnv: "MY_DB" },
      secrets: { "google-key": "GOOGLE_KEY" },
      vendors: { google: { on: true, keySecret: "google-key" } } });
    const r = checkSettings(c, {});
    expect(r.required).toEqual(["MY_DB", "MF_JOBS_ROOT"]);
    expect(r.optional).toContain("GOOGLE_KEY");
  });
});

describe("the host's commands", () => {
  const cli = path.resolve(import.meta.dirname, "../src/cli.ts");
  const file = path.join(os.tmpdir(), `settings-${process.pid}.json`);
  it.each(["app", "worker", "runner", "migrate"])(
    "%s stops before any work, naming all that is required", (cmd) => {
      fs.writeFileSync(file, "{}");
      const r = spawnSync(process.execPath, ["--import", "tsx", cli, cmd,
        file], { cwd: path.dirname(path.dirname(cli)), encoding: "utf8",
        env: { PATH: process.env["PATH"] ?? "", ...PROD },
        timeout: 120_000 });
      expect(r.status).toBe(2);
      expect(r.stderr).toMatch(/DATABASE_URL[^]*MF_JOBS_ROOT/);
    }, 130_000);
});

const root = path.resolve(import.meta.dirname, "../../..");
const READ = new RegExp("(?:process\\.env|\\benv)(?:\\??\\.|\\??\\[\\s*[\"'])"
  + "([A-Z][A-Z0-9_]{2,})", "g");
// set by the runtime or the framework, not by whoever runs the host
const RUNTIME = ["NODE_ENV", "NEXT_RUNTIME"];

function namesReadIn(dir: string): string[] {
  return fs.readdirSync(path.join(root, dir), { recursive: true })
    .map(String).filter((f) => /\.(tsx?|mjs)$/.test(f))
    .flatMap((f) => [...fs.readFileSync(path.join(root, dir, f), "utf8")
      .matchAll(READ)].map((m) => m[1]!));
}

describe("the settings list", () => {
  it("has every setting the host and the web app read", () => {
    const listed = new Set([...SETTINGS.map((s) => s.name), ...RUNTIME]);
    const read = [...namesReadIn("packages/host-prod/src"),
      ...namesReadIn("apps/web/src")];
    expect([...new Set(read.filter((n) => !listed.has(n)))]).toEqual([]);
  });
  it("names each once", () => {
    const names = SETTINGS.map((s) => s.name);
    expect(names.length).toBe(new Set(names).size);
  });
  it("is what docs/deploy/settings.md says", () => {
    expect(fs.readFileSync(DOC, "utf8")).toBe(renderSettingsDoc());
  });
});
