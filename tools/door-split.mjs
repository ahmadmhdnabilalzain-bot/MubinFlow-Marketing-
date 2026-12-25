#!/usr/bin/env node
// The door split (LEDGER 4vn).
//   node tools/door-split.mjs sizes    the door sizes before and after
//   node tools/door-split.mjs switch   doors carry the rule cards from
//     now on (org/ledger-scope.json active: true) and every ceiling of
//     org/door-size.json becomes its new size plus 5 per cent. Run it
//     only after the live A/B (tools/door-ab.mjs run --split) passed;
//     then node tools/build-pool.mjs.
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { REPO } from "./lib/knowledge-pool.mjs";
import { ceilingOf, doorTokens, sizeRows, sizesText }
  from "./lib/door-split.mjs";
import { isActive, loadScope, SCOPE_FILE } from "./lib/ledger-scope.mjs";

const SIZE_FILE = "org/door-size.json";
const rows = () => {
  const by = doorTokens(REPO);
  return sizeRows(REPO, by, Object.keys(by), isActive(loadScope(REPO)));
};

function switchOn() {
  const f = path.join(REPO, SCOPE_FILE);
  const scope = JSON.parse(fs.readFileSync(f, "utf8"));
  if (scope.active === true) throw new Error("the doors already carry "
    + "the cards");
  fs.writeFileSync(f, `${JSON.stringify({ ...scope, active: true }, null,
    1)}\n`);
  const g = path.join(REPO, SIZE_FILE);
  const sizes = JSON.parse(fs.readFileSync(g, "utf8"));
  for (const r of rows()) sizes.ceilings[r.service] = ceilingOf(
    r.tokensAfter);
  fs.writeFileSync(g, `${JSON.stringify(sizes, null, 2)}\n`);
  console.log("doors switched to the rule cards; ceilings lowered; run "
    + "node tools/build-pool.mjs");
}

const cmd = process.argv[2];
if (cmd === "sizes") console.log(sizesText(rows()));
else if (cmd === "switch") switchOn();
else {
  console.error("usage: door-split.mjs sizes|switch");
  process.exit(2);
}
