#!/usr/bin/env node
// One command to run every owner-held step live (LEDGER 4sm), the day
// the owner lifts the hold. Until then `run` refuses; `--dry` shows it
// all through the stand-in door and files what each row would file.
//   node tools/live-run.mjs plan [--json]
//   node tools/live-run.mjs run [--row WEB-02] [--dry] [--out dir]
import 'tsx';
import { pathToFileURL } from "node:url";
import { ownerRows, plan, planText, ROOT } from "./lib/live-run.mjs";
import { run } from "./lib/live-run-exec.mjs";

const USAGE = "usage: live-run.mjs plan [--json] | run [--row id] "
  + "[--dry] [--out dir]";

export function parse(argv) {
  const a = { cmd: argv[0], row: null, dry: false, json: false,
    out: undefined, root: ROOT };
  for (let i = 1; i < argv.length; i += 1) {
    const f = argv[i];
    if (f === "--dry") a.dry = true;
    else if (f === "--json") a.json = true;
    else if (f === "--row") a.row = argv[++i];
    else if (f === "--out") a.out = argv[++i];
    else if (f === "--root") a.root = argv[++i];
    else throw new Error(`${USAGE}\nunknown flag ${f}`);
  }
  return a;
}

export async function main(argv, say = console.log) {
  const a = parse(argv);
  if (a.cmd === "plan") {
    const rows = plan(a.root);
    say(a.json ? JSON.stringify(rows, null, 1) : planText(rows));
    return 0;
  }
  if (a.cmd !== "run") throw new Error(USAGE);
  const all = ownerRows(a.root);
  const rows = a.row ? all.filter((r) => r.id === a.row) : all;
  if (!rows.length) throw new Error(`no owner-held row ${a.row}`);
  const r = await run(rows, a);
  if (r.refused.length) {
    say(`refused: the owner's hold stands (4sm); nothing was run\n`
      + r.refused.map((x) => `  ${x}`).join("\n"));
    return 2;
  }
  say(`${a.dry ? "dry run" : "live run"}: ${r.filed.length} proof `
    + `file(s)\n${r.filed.join("\n")}`);
  if (r.failed.length) say(`failed:\n${r.failed.join("\n")}`);
  return r.failed.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
    console.error(e.message);
    process.exit(1);
  });
}
