// LEDGER 4ty: a generation call made outside generate() is found.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { callSites, loopProblems, loopSites } from
  "./lib/gen-loop-scan.mjs";

const REPO = path.resolve(import.meta.dirname, "..");
// the open list may only shrink: lower this as sites are routed
const OPEN_MAX = 5;

function repo(files, sites = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-"));
  for (const [f, t] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), t);
  }
  return { dir, sites };
}
const list = (...files) => [{ why: "x", files }];

test("every call site of the repository is in a list", () => {
  assert.deepEqual(loopProblems(REPO, loopSites(REPO)), []);
});

test("the open list only shrinks", () => {
  const n = loopSites(REPO).open.flatMap((o) => o.files).length;
  assert.ok(n <= OPEN_MAX, `${n} open sites, ceiling ${OPEN_MAX}`);
});

test("planted: a model call outside generate() is found", () => {
  const { dir } = repo({ "tools/rogue.mjs":
    "const r = await gatedCommand({}, run);\n" });
  const out = loopProblems(dir, {});
  assert.match(out.join("\n"), /tools\/rogue.mjs: makes a generation call/);
});

test("planted: a picture call outside generate() is found", () => {
  const { dir } = repo({ "tools/pic.mjs":
    "import { runFalOp } from '../packages/media-gen/src/fal-run.ts';\n"
    + "await runFalOp(c, op);\n" });
  assert.equal(callSites(dir).includes("tools/pic.mjs"), true);
});

test("planted: a route that does not call the loop is found", () => {
  const { dir } = repo({ "tools/seat.mjs": "await gatedCommand(a, b);\n" });
  const out = loopProblems(dir, { routes: list("tools/seat.mjs") });
  assert.match(out.join(), /is a route but does not call generate/);
  fs.writeFileSync(path.join(dir, "tools/seat.mjs"),
    "import { generate } from './lib/gen-loop.mjs';\n"
    + "await generate(j, p); gatedCommand(a, b);\n");
  assert.deepEqual(loopProblems(dir, { routes: list("tools/seat.mjs") }),
    []);
});

test("planted: a listed file that is gone, or listed twice", () => {
  const { dir } = repo({ "tools/a.mjs": "gatedFetch(u);\n" });
  const bad = loopProblems(dir, { infra: list("tools/gone.mjs"),
    open: list("tools/a.mjs"), notGeneration: list("tools/a.mjs") });
  assert.match(bad.join("\n"), /gone.mjs: listed as infra but not a file/);
  assert.match(bad.join("\n"), /a.mjs: listed as notGeneration and open/);
});

test("comments that name a call are not call sites", () => {
  const { dir } = repo({ "tools/c.mjs": "// uses gatedFetch( here\n" });
  assert.deepEqual(callSites(dir), []);
});

test("planted: only test kits open the loop in code (4ua)", () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (["node_modules", ".git", ".next", "jobs", "dist"].includes(e.name)) {
        continue;
      }
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!/\.(mjs|ts)$/.test(e.name)) continue;
      if (/\.test\.|testkit|fixtures|\/tests?\/|gen-loop-session\./.test(p)) {
        continue;
      }
      if (/injectLoop|gen-loop-open-testkit/.test(
        fs.readFileSync(p, "utf8"))) bad.push(p);
    }
  };
  for (const d of ["tools", "packages", "apps"]) walk(path.join(REPO, d));
  assert.deepEqual(bad, []);
});

test("FIX-GREEN-2: no route outside media-gen calls the film seams", () => {
  const out = spawnSync("git", ["grep", "-lE",
    "(runDialogueShot|dubThenRelip)\\(", "--", "tools", "packages",
    "apps"], { cwd: REPO, encoding: "utf8" }).stdout.split("\n")
    .filter(Boolean);
  const bad = out.filter((f) => !f.startsWith("packages/media-gen/")
    && !/(\/tests?\/|\.test\.)/.test(f));
  assert.deepEqual(bad, [], "a product path must reach a film through "
    + "generate(), not through the typed seam");
});
