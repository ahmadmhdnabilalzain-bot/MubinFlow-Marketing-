// The two scans behind tools/actions-sites.test.mjs: call sites without
// their actions.
import fs from "node:fs";
import path from "node:path";

const SEAT = new RegExp("(?<![.\\w])(claudeAsk|gatedCommand|doorSession|"
  + "generateWith|askOf|readerOf|chatAsk)\\(|[.](claudeAsk|ask)\\(\\{");
const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*|import)/
  .test(l) && !/^\s*(export )?(async )?function/.test(l)).join("\n");
// the doors themselves, and the loop: their callers declare
const SEAMS = new Set(["tools/lib/claude-ask.mjs", "tools/lib/usage.mjs",
  "packages/runner/src/door-session.ts", "tools/lib/gen-loop-ports.mjs",
  "tools/lib/gen-loop-scan.mjs", "tools/lib/gen-loop-session.mjs",
  "tools/lib/social-loop.mjs"]);
// measurements, proofs and library builders: they make nothing for an order
const OFF = new RegExp("(/fixtures/|/scripts/|-live[.]mjs|/live/|"
  + "-beat[.]mjs|testkit|-cases[.]mjs|-scenario|pool-exam|live-run|"
  + "order-call-sites|reference-consumers|past-seats|card-deps|"
  + "build-agents|gen-org|converge-replay|eval-run|media-gen)");

/** Every problem of the call sites against org/action-sites.json. */
export function siteProblems(root, map, files, read = (f) =>
  fs.readFileSync(path.join(root, f), "utf8")) {
  const none = new Set(Object.values(map.none).flat());
  const later = new Set(Object.values({ ...map.byArtifact,
    ...map.byStep }).flat());
  const out = [];
  for (const f of files) {
    if (SEAMS.has(f) || none.has(f) || later.has(f)) continue;
    const listed = map.sites[f];
    if (!listed && OFF.test(f)) continue;
    const t = code(read(f));
    if (!SEAT.test(t)) continue;
    if (!listed) out.push(`${f}: calls a seat and is in no list`);
    else if (!/\bactions\b/.test(t)) out.push(`${f}: declares no action`);
    else {
      out.push(...listed.filter((id) => !new RegExp(`["']${id}["']`)
        .test(t)).map((id) => `${f}: "${id}" is not declared in code`));
    }
  }
  return out;
}
