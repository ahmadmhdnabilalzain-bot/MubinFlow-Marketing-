// Prints the guides of the pool that no action opens, by group of
// org/actions-unread.json: `node tools/actions-unread.mjs [--files]`.
// `--write` records each group's count after a decision.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/actions.mjs";
import { unreadByGroup } from "./lib/actions-scan.mjs";

const groups = unreadByGroup(ROOT);
for (const g of groups) {
  console.log(`${g.files.length} (allowed ${g.count}) ${g.why}`);
  if (process.argv.includes("--files")) console.log(g.files.join("\n"));
}
if (process.argv.includes("--write")) {
  const f = path.join(ROOT, "org", "actions-unread.json");
  // only the counts change: the file keeps its short lines
  let i = 0;
  fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/"count": \d+/g,
    () => `"count": ${groups[i++].files.length}`));
}
