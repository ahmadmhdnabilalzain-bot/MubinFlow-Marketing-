// Mechanical checks for the web-developer minimum bar: a thin CLI over
// `packages/site-check`, which the production agent calls as `site_check`.
// Usage: node tools/site-bar-check.mjs <url> [--lang en|ar] [--json]
import {
  parseArgs, formatText, formatJson, exitCode, runChecks,
} from '../packages/site-check/src/bar/index.mjs';

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  const results = await runChecks(opts);
  console.log(opts.json ? formatJson(opts.url, results)
    : formatText(opts.url, results));
  process.exit(exitCode(results));
}

main().catch((e) => {
  console.error(`site-bar-check failed: ${e.message}`);
  process.exit(2);
});
