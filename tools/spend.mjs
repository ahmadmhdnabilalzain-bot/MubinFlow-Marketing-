#!/usr/bin/env node
// The spend ledger's tool: report, check, backfill, fal.
//   node tools/spend.mjs report [--since d] [--from d] [--to d]
//     [--totals]
//   node tools/spend.mjs check
//   node tools/spend.mjs backfill
//   node tools/spend.mjs fal [--from d]
import 'tsx';
import {
  committedUsage, importLines, missing, readSpend, render, summarise,
} from "./lib/spend-report.mjs";
import { costTruth, renderCost } from "./lib/spend-cost-report.mjs";
import { reconcileFal } from "./lib/spend-fal.mjs";
import { liveReport } from "./lib/cache-check-live.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (n) => { const i = rest.indexOf(`--${n}`);
  return i < 0 ? undefined : rest[i + 1]; };

async function main() {
  if (cmd === "report") {
    const from = opt("since") ?? opt("from");
    const t = summarise(readSpend(), { from, to: opt("to") });
    console.log(render(t, rest.includes("--totals")));
    console.log(renderCost(costTruth(readSpend(),
      { since: from, to: opt("to") })));
    // print only: the prompt cache's day (LEDGER 4vb), never a failure
    console.log(liveReport({ day: opt("to") }).text);
  } else if (cmd === "check") {
    const gone = missing(committedUsage(), readSpend());
    if (gone.length) {
      console.error(`spend check: ${gone.length} usage line(s) have no `
        + "spend line (run: node tools/spend.mjs backfill); first: "
        + `${gone[0].source}`);
      process.exitCode = 1;
    } else console.log("spend check: every usage line has a spend line");
  } else if (cmd === "backfill") {
    const n = importLines(committedUsage());
    console.log(`spend backfill: ${n} line(s) added`);
  } else if (cmd === "fal") {
    console.log(await reconcileFal({ from: opt("from") }));
  } else {
    console.error("usage: spend.mjs report|check|backfill|fal");
    process.exitCode = 2;
  }
}
main().catch((e) => { console.error(e.message); process.exitCode = 1; });
