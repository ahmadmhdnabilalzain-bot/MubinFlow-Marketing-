#!/usr/bin/env node
// The prompt-cache guard (LEDGER 4vb): proves the cache is working.
//   node tools/cache-check.mjs static
//     fails when a model call path lacks the door's cache boundary,
//     the TTL is not 1 hour, or anything varying sits before it
//   node tools/cache-check.mjs live [--day d] [--root dir]
//     fails when a repeat call of one pool prefix inside the TTL read
//     0 cache tokens, or the day's read share on such calls is < 90%
//     (--only-roots reads the --root folders alone, not the repository)
import 'tsx';
import { staticProblems } from "./lib/cache-check-static.mjs";
import { liveReport } from "./lib/cache-check-live.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (n) => { const i = rest.indexOf(`--${n}`);
  return i < 0 ? undefined : rest[i + 1]; };
const opts = (n) => rest.flatMap((x, i) => x === `--${n}`
  ? [rest[i + 1]] : []);

if (cmd === "static") {
  const bad = staticProblems();
  if (bad.length) {
    console.error(`cache check static: ${bad.length} problem(s)`);
    for (const p of bad) console.error(`  ${p}`);
    process.exitCode = 1;
  } else console.log("cache check static: every call path carries the "
    + "door's boundary; 1 hour TTL; nothing varies before it");
} else if (cmd === "live") {
  const r = liveReport({ day: opt("day"), roots: opts("root"),
    ...(rest.includes("--only-roots") ? { repo: null } : {}),
    ...(opt("settle") ? { settleMs: 1000 * Number(opt("settle")) } : {}) });
  console.log(r.text);
  if (r.problems.length) process.exitCode = 1;
} else {
  console.error("usage: cache-check.mjs static | live [--day d] "
    + "[--root dir] [--settle seconds]");
  process.exitCode = 2;
}
