// Before release a known gap never ships (LEDGER 4zl, 4zn, 4zo): a call
// site without its actions, an action whose guide is gone, or a guide
// of the pool that nothing opens turns this red. Running orders never
// stop; these tests are where it is strict.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/actions.mjs";
import { callSites } from "./lib/gen-loop-scan.mjs";
import { siteProblems } from "./lib/actions-scan.mjs";

const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));

test("every call site declares its actions in code", () => {
  assert.deepEqual(siteProblems(ROOT, json("org/action-sites.json"),
    callSites(ROOT)), []);
});

test("planted: a site that declares none, or another, is found", () => {
  const map = { sites: { "tools/x.mjs": ["caption"] }, none: {},
    byArtifact: {} };
  const read = (t) => () => t;
  const seat = "await claudeAsk({ model, task });";
  assert.match(siteProblems(ROOT, map, ["tools/x.mjs"], read(seat))
    .join(), /declares no action/);
  assert.match(siteProblems(ROOT, map, ["tools/x.mjs"],
    read(`const a = { actions: ["report"] }; ${seat}`)).join(),
    /"caption" is not declared/);
  assert.match(siteProblems(ROOT, { sites: {}, none: {}, byArtifact: {} },
    ["tools/x.mjs"], read(seat)).join(), /in no list/);
});
