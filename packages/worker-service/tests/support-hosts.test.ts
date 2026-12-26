// LEDGER 4rm: every host that builds the service passes the support
// hook, so no host leaves support entries waiting. A new host that
// builds it without the hook fails here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PACKAGES = path.resolve(import.meta.dirname, "../..");
/** Hosts that build the service and say why they have no seats. */
const NO_SEATS: Record<string, string> = {
  "road/src/figures.ts": "a proof run of the days over a pilot host; it "
    + "must never call a model",
  "e2e-agency/src/later.ts": "a test stage over a pilot host; it must "
    + "never call a model",
};

/** The code of a file, with its comments taken out. */
const codeOf = (f: string) => readFileSync(f, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (n === "node_modules" || n === "tests" || n === "dist") return [];
    if (statSync(p).isDirectory()) return sources(p);
    return p.endsWith(".ts") ? [p] : [];
  });
}

describe("every host that builds the service passes the support hook",
  () => {
    const hosts = readdirSync(PACKAGES).flatMap((pkg) => {
      const src = path.join(PACKAGES, pkg, "src");
      try { statSync(src); } catch { return []; }
      return sources(src).filter((f) => /\bcreateService\(/.test(
        codeOf(f)) && !f.endsWith("worker-service/src/service.ts"))
        .map((f) => path.relative(PACKAGES, f).split(path.sep).join("/"));
    });
    it("finds the hosts", () => {
      expect(hosts).toContain("host-prod/src/worker.ts");
      expect(hosts).toContain("worker-service/src/cli.ts");
    });
    it.each(hosts)("%s", (f) => {
      const src = codeOf(path.join(PACKAGES, f));
      if (NO_SEATS[f]) return;
      expect(src).toMatch(/\bsupport:\s*supportHook\(/);
      expect(src).toMatch(/\bhanded:\s*intakeWatchHook\(/);
    });
  });
