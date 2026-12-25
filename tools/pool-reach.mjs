#!/usr/bin/env node
// Proof that each agent's calls reach the pool, with no model behind them:
//   node --import tsx tools/pool-reach.mjs [--out dir]
// Writes reach.tsv (one row an agent and step: what the step map says it
// must carry, what it carried, what is missing, each file by checksum)
// and unreached.txt. Exit 1 when anything is missing, unreached, or a
// settled answer is not yet written into the page it settles. A list of
// links (sources.md) is exempt; org/settled itself is a lead record.
import 'tsx';
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pairs, reachOf } from "./lib/pool-reach.mjs";
import { orphansOf } from "./lib/pool-reach-orphans.mjs";
import { unwritten } from "./lib/pool-reach-settled.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

const at = process.argv.indexOf("--out");
const out = path.resolve(at > 0 ? process.argv[at + 1]
  : path.join(REPO, "docs/verification/pool-reach"));

const sums = new Map();
const sum = (f) => {
  if (!sums.has(f)) {
    const p = path.join(REPO, f);
    sums.set(f, fs.existsSync(p) ? crypto.createHash("sha256")
      .update(fs.readFileSync(p)).digest("hex").slice(0, 8) : "gone");
  }
  return sums.get(f);
};
const listed = (files) => files.map((f) => `${f}@${sum(f)}`).join(";");

const rows = pairs(REPO).map((p) => reachOf(p, REPO));
const unreached = orphansOf(REPO, rows);
const head = ["agent", "step", "does", "services", "must-have",
  "carried of must-have", "files in the calls", "missing"];
const body = rows.map((r) => [r.agent, r.step, r.judge ? "judge" : "make",
  r.services.join(","), listed(r.must),
  listed(r.must.filter((f) => r.carried.includes(f))), r.carried.length,
  r.missing.join(";")].join("\t"));
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "reach.tsv"),
  `${[head.join("\t"), ...body].join("\n")}\n`);
fs.writeFileSync(path.join(out, "unreached.txt"),
  unreached.map((f) => `${f}\n`).join(""));

const left = unwritten(REPO);
for (const x of left) console.log(`settled ${x.id}: ${x.file}: ${x.why}`);
const short = rows.filter((r) => r.missing.length);
console.log(`${new Set(rows.map((r) => r.agent)).size} agents, `
  + `${rows.length} agent-steps, ${short.length} with something missing, `
  + `${unreached.length} pool files unreached, `
  + `${left.length} settled answers not written in`);
process.exit(short.length || unreached.length || left.length ? 1 : 0);
