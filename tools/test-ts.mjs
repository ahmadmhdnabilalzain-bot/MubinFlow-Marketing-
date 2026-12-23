// Runs every package's tests. The packages that drive a real browser,
// start a server or build whole kits (the site packages, the web app and
// brand-kit) run one at a time after all the others have finished: under
// package parallelism they starve each other and time out.
import { spawnSync } from "node:child_process";

const BROWSER = ["site-judge", "site-audit", "site-runtime", "web", "brand-kit"]
  .map((n) => `@payroll/marketing-${n}`);

function run(args) {
  const r = spawnSync("pnpm", ["-r", "--no-bail", "--if-present", ...args,
    "test"], { stdio: "inherit" });
  return r.status === 0 ? 0 : 1;
}

// both groups run even if the first fails, so every red test is listed
const rest = run(BROWSER.map((n) => `--filter=!${n}`));
const browser = run(["--workspace-concurrency=1",
  ...BROWSER.map((n) => `--filter=${n}`)]);
process.exit(rest || browser);
