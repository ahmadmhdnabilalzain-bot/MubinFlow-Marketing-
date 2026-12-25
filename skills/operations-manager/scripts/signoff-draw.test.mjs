import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "signoff-draw.mjs"), ...a], { encoding: "utf8" });

test("adds the draw to the stage hours", () => {
  const out = run("--stage-hours", "10", "--available", "20",
    "--signoff", "client releaser:6:10", "--signoff", "agent:3:20");
  assert.match(out, /client releaser: 1 h/);
  assert.match(out, /draw 2 h; stage hours now 12/);
  assert.match(out, /load 50.0% -> 60.0%/);
});
