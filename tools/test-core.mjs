// Runs the suites that must stay green: contract, engine, marketing and
// the road (one client, end to end, on the production host: it fails
// when a gate or a step no longer fits the flow that walks through it).
// All run even if one fails; the exit code is 1 if any failed.
import { spawnSync } from "node:child_process";

const SUITES = ["contract", "engine", "marketing", "marketing-road"]
  .map((n) => `--filter=@payroll/${n}`);

const r = spawnSync("pnpm", ["--no-bail", ...SUITES, "test"],
  { stdio: "inherit" });
process.exit(r.status ?? 1);
