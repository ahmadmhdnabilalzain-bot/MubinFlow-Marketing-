// Mechanical checks for the web-developer minimum bar.
// Usage: node tools/site-bar-check.mjs <url> [--lang en|ar] [--json]
import { parseArgs, formatText, formatJson, exitCode } from
  './lib/bar-check/report.mjs';
import { runChecks } from './lib/bar-check/run.mjs';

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
