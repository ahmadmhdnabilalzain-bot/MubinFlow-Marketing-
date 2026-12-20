// Runs once before the suite (the guard against the hang): the walk
// tests stall for minutes when the knowledge index or the generated
// agent files are out of date, because a run is refused with a line the
// host hides. Check them first and stop at once, naming the command.
import { spawnSync } from "node:child_process";
import path from "node:path";

export default function setup() {
  const root = path.resolve(import.meta.dirname, "../../..");
  const r = spawnSync("node", ["--import", "tsx",
    "tools/build-agents.mjs", "--check"], { cwd: root, encoding: "utf8",
    timeout: 120_000 });
  if (r.status !== 0) {
    throw new Error("the generated agent files or the knowledge index "
      + "are out of date: run `npm run gen` at the root.\n"
      + `${r.stdout}${r.stderr}`.slice(0, 800));
  }
}
