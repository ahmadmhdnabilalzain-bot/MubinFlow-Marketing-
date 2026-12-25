#!/usr/bin/env node
// Prints every place in the tracked files that names a removed seat, as
// path:line (line 0: the file's own name). Exit 1 when there is one.
//   node tools/find-gone.mjs [path-prefix...]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { goneLines, namesGone, textOf } from "./lib/gone-names.mjs";

const want = process.argv.slice(2);
const files = execFileSync("git", ["ls-files", "-z"], { maxBuffer: 1 << 28 })
  .toString().split("\0").filter((f) => f
    && !f.startsWith("docs/history/chat-") && fs.existsSync(f)
    && (!want.length || want.some((w) => f.startsWith(w))));
let found = 0;
const say = (place) => { found++; console.log(place); };
for (const f of files) {
  if (namesGone(f, f)) say(`${f}:0`);
  for (const n of goneLines(textOf(f, fs.readFileSync(f)), f)) say(`${f}:${n}`);
}
console.error(`${found} places`);
process.exitCode = found ? 1 : 0;
