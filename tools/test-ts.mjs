// Runs every package's tests. The packages that drive a real browser or
// start a server (the site packages and the web app) run one at a time
// after all the others have finished: under package parallelism their
// pages starve each other and time out.
import { spawnSync } from "node:child_process";

const BROWSER = ["site-judge", "site-audit", "site-runtime", "web"]
  .map((n) => `@payroll/marketing-${n}`);

function run(args) {
  const r = spawnSync("pnpm", ["-r", "--if-present", ...args, "test"],
    { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run(BROWSER.map((n) => `--filter=!${n}`));
run(["--workspace-concurrency=1", ...BROWSER.map((n) => `--filter=${n}`)]);
