// Runs every package's tests, one package at a time. Each package's own
// runner already uses every core, so several packages at once starve each
// other and pass their time limits. Every package runs even after a
// failure, so every red test is listed.
import { spawnSync } from "node:child_process";

const r = spawnSync("pnpm", ["-r", "--no-bail", "--if-present",
  "--workspace-concurrency=1", "test"], { stdio: "inherit" });
process.exit(r.status === 0 ? 0 : 1);
