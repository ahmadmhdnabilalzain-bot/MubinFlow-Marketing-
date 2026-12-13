// Runs every package's tests. The packages that drive a real browser,
// start a server or build whole kits (the site packages, the web app and
// brand-kit) run one at a time after all the others have finished: under
// package parallelism they starve each other and time out.
import { spawnSync } from "node:child_process";

const BROWSER = ["site-judge", "site-audit", "site-runtime", "web", "brand-kit"]
  .map((n) => `@payroll/marketing-${n}`);

function run(args) {
  const r = spawnSync("pnpm", ["-r", "--if-present", ...args, "test"],
    { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run(BROWSER.map((n) => `--filter=!${n}`));
run(["--workspace-concurrency=1", ...BROWSER.map((n) => `--filter=${n}`)]);
