// What the jobs on record cost, as their usage lines price them: one
// figure a route that a stored job ran.
import fs from "node:fs";
import path from "node:path";
import { walk, jobOf } from "./pool-proof-records.mjs";

/** The stored jobs that ran each route. */
const RAN = { marketing: [], website: ["mubinflow-ae-site", "internal"],
  content: ["mubinflow-social-1"] };

export function costOnRecord(root) {
  const calls = new Map();
  const files = walk(path.join(root, "jobs"))
    .filter((f) => f.endsWith("usage.jsonl"));
  for (const f of files) {
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      if (!line) continue;
      const l = JSON.parse(line);
      if (l.outcome === "pending" || l.job === "INT-arabic-gate") continue;
      calls.set(l.callId, { job: jobOf(f, root), usd: l.costUsd ?? 0 });
    }
  }
  return Object.fromEntries(Object.entries(RAN).flatMap(([route, jobs]) => {
    const mine = [...calls.values()].filter((c) => jobs.includes(c.job));
    if (!mine.length) return [];
    const usd = mine.reduce((n, c) => n + c.usd, 0);
    return [[route, `USD ${usd.toFixed(0)}, ${mine.length} calls`]];
  }));
}
