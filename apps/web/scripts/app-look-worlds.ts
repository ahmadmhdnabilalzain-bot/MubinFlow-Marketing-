// The two made-up worlds the app-look order reads the app on: a bakery
// with pieces, figures and a plan chat, and a bakery with a paid website
// job. Prints one JSON line naming both folders and the ids.
//   npx tsx scripts/app-look-worlds.ts <scratch-folder>
import { spawnSync } from "node:child_process";
import path from "node:path";

const WEB = path.resolve(import.meta.dirname, "..");
const out = path.resolve(process.argv[2] ?? "");
const demo = path.join(out, "demo");
// the first post add-pieces asks the client about
const PIECE = "00000000-0000-4000-8000-000000b00001";

function run(script: string, args: string[], env = {}): string {
  const r = spawnSync("npx", ["tsx", script, ...args], { cwd: WEB,
    encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`${script}: ${r.stderr || r.stdout}`);
  return r.stdout;
}

run("scripts/make-demo-run.ts", [demo]);
run("scripts/add-pieces.ts", [demo]);
run("scripts/add-figures.ts", [demo]);
run("scripts/add-returned.ts", [demo]);
run("scripts/add-plan-chat.ts", [], { MARKETING_RUN_FOLDER: demo });
const printed = run("scripts/seed-job-screens.ts", ["3199"],
  { MARKETING_RUN_FOLDER: "" });
const job = /^JOB (\S+)/m.exec(printed)?.[1];
const folder = /^FOLDER (\S+)/m.exec(printed)?.[1];
if (!job || !folder) throw new Error(`job world: ${printed}`);
console.log(JSON.stringify({ demo, job: folder,
  ids: { job, piece: PIECE } }));
