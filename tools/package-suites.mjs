#!/usr/bin/env node
// The list-maker of CI's package suites: every workspace package with a
// test script that test-core and the studio job do not run, dealt into
// shards of even time. A new package is picked up by itself.
//   node tools/package-suites.mjs <i>/<n> [--list]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUITES } from "./test-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Run by jobs of their own in check.yml. */
export const COVERED = [...SUITES, "@payroll/marketing-studio"];
/** Seconds taken as the time of a package not measured yet. */
export const UNMEASURED = 60;
/** Too long for one shard: their test files are cut into this many
 * parts (vitest's own `--shard`), so every file still runs once. */
export const PARTS = { "@payroll/marketing-web": 14,
  "@payroll/marketing-host-prod": 3,
  "@payroll/marketing-worker-service": 2 };
/** Minutes one unit (a package, or a part of one) may take. */
export const MINUTES = 15;

/** The units of `names`: a name, or "name i/n" for each of its parts. */
export const units = (names) => names.flatMap((x) => (PARTS[x]
  ? Array.from({ length: PARTS[x] }, (_, i) => `${x} ${i + 1}/${PARTS[x]}`)
  : [x]));
/** A unit as pnpm's arguments. */
export function argsOf(unit) {
  const [name, part] = unit.split(" ");
  return [`--filter=${name}`, "test",
    ...(part ? [`--shard=${part}`] : [])];
}

const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

/** The folders pnpm-workspace.yaml names, `x/*` expanded. */
function folders(root) {
  const yaml = fs.readFileSync(path.join(root, "pnpm-workspace.yaml"), "utf8");
  const list = yaml.split(/^packages:\s*$/m)[1].split(/^(?=\S)/m)[0];
  return [...list.matchAll(/^\s*-\s*"?([^"\n]+?)"?\s*$/gm)].flatMap(
    ([, p]) => p.endsWith("/*")
      ? fs.readdirSync(path.join(root, p.slice(0, -2)))
        .map((d) => `${p.slice(0, -2)}/${d}`)
      : [p]);
}

/** Every package with a test script that no other job runs, by name. */
export function uncovered(root = ROOT) {
  return folders(root).flatMap((d) => {
    const f = path.join(root, d, "package.json");
    if (!fs.existsSync(f)) return [];
    const p = json(f);
    return p.scripts?.test && !COVERED.includes(p.name) ? [p.name] : [];
  }).sort();
}

/** Seconds each package's tests took in CI (runs 1037 and 1038). */
export const measured = (root = ROOT) =>
  json(path.join(root, "tools/package-suites-seconds.json")).seconds;

/** One unit's tests: passed, failed or timed out. */
function runOne(name) {
  const t = Date.now();
  const r = spawnSync("pnpm", argsOf(name),
    { stdio: "inherit", timeout: 60_000 * MINUTES });
  const result = r.error?.code === "ETIMEDOUT" ? "TIMED OUT"
    : r.status === 0 ? "passed" : "FAILED";
  return { name, result, seconds: Math.round((Date.now() - t) / 1000) };
}

/** Each result as it comes, so a shard cut short still shows them. */
function runAll(names) {
  const file = process.env.GITHUB_STEP_SUMMARY;
  const say = (line) => {
    console.log(line);
    if (file) fs.appendFileSync(file, `${line}\n`);
  };
  say("| package | result | seconds |\n|---|---|---|");
  const done = names.map((name) => {
    const d = runOne(name);
    say(`| ${d.name} | ${d.result} | ${d.seconds} |`);
    return d;
  });
  const bad = done.filter((d) => d.result !== "passed");
  console.log(`\n${done.length - bad.length} passed, ${bad.length} not:`);
  for (const d of bad) console.log(`RED ${d.name} ${d.result}`);
  return bad.length ? 1 : 0;
}

/** `n` shards of units: longest first, each into the lightest so far.
 * A part takes its own measured seconds, else its share of its
 * package's. */
export function shardsOf(names, seconds, n) {
  const out = Array.from({ length: n }, () => ({ total: 0, names: [] }));
  const took = (unit) => {
    const [name] = unit.split(" ");
    return seconds[unit]
      ?? (seconds[name] ?? UNMEASURED) / (PARTS[name] ?? 1);
  };
  for (const x of units(names).sort((a, b) => took(b) - took(a)
    || a.localeCompare(b))) {
    const s = out.reduce((a, b) => (b.total < a.total ? b : a));
    s.names.push(x);
    s.total += took(x);
  }
  return out;
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [i, n] = String(process.argv[2]).split("/").map(Number);
  if (!(Number.isInteger(i) && Number.isInteger(n) && i >= 1 && i <= n)) {
    throw new Error(`no shard ${process.argv[2]}`);
  }
  const { names, total } = shardsOf(uncovered(), measured(), n)[i - 1];
  console.log(`shard ${i}/${n}: ${names.length} units, about ${
    Math.round(total)} s`);
  if (process.argv.includes("--list")) console.log(names.join("\n"));
  else process.exit(runAll(names));
}
