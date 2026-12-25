// The two scans behind tools/actions-sites.test.mjs: call sites without
// their actions, and guides of the pool that no action opens.
import fs from "node:fs";
import path from "node:path";
import { actionMap } from "./actions.mjs";
import { craftMap } from "./craft-handover.mjs";
import { flatten, loadPool } from "./knowledge-pool.mjs";

const SEAT = new RegExp("(?<![.\\w])(claudeAsk|gatedCommand|doorSession|"
  + "generateWith|askOf|readerOf|chatAsk)\\(|[.](claudeAsk|ask)\\(\\{");
const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*|import)/
  .test(l) && !/^\s*(export )?(async )?function/.test(l)).join("\n");
// the doors themselves, and the loop: their callers declare
const SEAMS = new Set(["tools/lib/claude-ask.mjs", "tools/lib/usage.mjs",
  "packages/runner/src/door-session.ts", "tools/lib/gen-loop-ports.mjs",
  "tools/lib/gen-loop-scan.mjs", "tools/lib/gen-loop-session.mjs",
  "tools/lib/social-loop.mjs", "tools/lib/gen-loop-floor.mjs"]);
// measurements, proofs and library builders: they make nothing for an order
const OFF = new RegExp("(/fixtures/|/scripts/|-live[.]mjs|/live/|"
  + "-beat[.]mjs|testkit|-cases[.]mjs|-scenario|door-ab|pool-exam|live-run|"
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

const GUIDE = new RegExp("^(skills|docs/(standards|benchmarks/makers|"
  + "benchmarks/words))/.*[.]md$");

/** The guides the actions open, by file. */
export function opened(root) {
  const map = actionMap(root);
  const craft = craftMap(root);
  const rows = Object.values(map.actions).flatMap((a) =>
    [...(a.guides ?? []), ...(a.judgeGuides ?? [])]);
  const theirs = [...Object.values(craft.works),
    ...Object.values(craft.people), ...craft.makers.map(([, r]) => r)].flat();
  const bar = Object.values(map.actions).some((a) => a.sectorBar)
    ? barFiles(root) : [];
  return new Set([...[...rows, ...theirs].map((r) => r[0]), ...bar]);
}

/** What the sector-bar door opens for an action marked `sectorBar`:
 * every guide and reference study org/sector-bar.json names. */
export function barFiles(root) {
  const bar = JSON.parse(fs.readFileSync(path.join(root, "org",
    "sector-bar.json"), "utf8"));
  const studies = bar.sectors.flatMap((s) => [s.guide,
    ...s.references.flatMap((r) => [r.study, ...(r.moreStudies ?? [])])]);
  const any = "skills/taste/library/sector-bars/any-site.md";
  return [...new Set([any, ...studies].filter(Boolean))];
}

/** The unopened guides in each group of org/actions-unread.json (the
 * first that matches), and last those no group covers. */
export function unreadByGroup(root, files) {
  const known = opened(root);
  const groups = JSON.parse(fs.readFileSync(path.join(root, "org",
    "actions-unread.json"), "utf8")).groups.map((g) => ({ ...g,
    files: [] }));
  const none = { why: "no reason given", count: 0, files: [] };
  const pool = files ?? flatten(loadPool(root).tree).map((f) => f.path);
  for (const f of pool.filter((x) => GUIDE.test(x) && !known.has(x))) {
    (groups.find((g) => new RegExp(g.match.join?.join("") ?? g.match)
      .test(f)) ?? none).files.push(f);
  }
  return [...groups, none];
}

/** Guides no reason covers: a new one raises its group past the count
 * recorded when the group was judged. */
export function unreadGuides(root, files) {
  return unreadByGroup(root, files).filter((g) => files
    ? g.why === "no reason given" || g.files.length
      && g.why.startsWith("not yet tied")
    : g.files.length > g.count).flatMap((g) => g.files);
}
