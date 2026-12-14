// Runs the suites that must stay green: contract, engine and marketing.
// All three run even if one fails; the exit code is 1 if any failed.
import { spawnSync } from "node:child_process";

const SUITES = ["contract", "engine", "marketing"]
  .map((n) => `--filter=@payroll/${n}`);

const r = spawnSync("pnpm", ["--no-bail", ...SUITES, "test"],
  { stdio: "inherit" });
process.exit(r.status ?? 1);
