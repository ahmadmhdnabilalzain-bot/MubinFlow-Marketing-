// Runs the suites that must stay green: contract, engine, marketing and
// the road (one client, end to end, on the production host: it fails
// when a gate or a step no longer fits the flow that walks through it).
// All run even if one fails; the exit code is 1 if any failed.
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const SUITES = ["contract", "engine", "marketing", "marketing-road"]
  .map((n) => `@payroll/${n}`);

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // CI names one suite a job, so a slow one cannot cut off the others
  const named = [process.env.CORE_SUITE].filter(Boolean)
    .map((n) => `@payroll/${n}`);
  const unknown = named.filter((n) => !SUITES.includes(n));
  if (unknown.length) throw new Error(`no core suite ${unknown}`);
  const r = spawnSync("pnpm", ["--no-bail",
    ...(named.length ? named : SUITES).map((n) => `--filter=${n}`), "test"],
  { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
