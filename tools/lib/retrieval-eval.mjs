// The retrieval eval (LEDGER 4tz): fixed realistic tasks, two per
// service (org/retrieval-eval.json), each with the paths a senior would
// accept. precision@6 = the share of the returned passages (up to 6)
// that are on topic; a task that returns none scores 0.
import fs from "node:fs";
import path from "node:path";
import { retrieve } from "./pool-retrieve.mjs";
import { REPO } from "./knowledge-pool.mjs";

const j = (v) => [].concat(v).join("");

export function loadEval(root = REPO) {
  return JSON.parse(fs.readFileSync(path.join(root, "org",
    "retrieval-eval.json"), "utf8"));
}

/** Runs every task through `fn` (default: the live retrieval). */
export function runEval(opts = {}) {
  const root = opts.root ?? REPO, ev = loadEval(root);
  const fn = opts.retrieve ?? retrieve;
  const rows = ev.tasks.map((t) => {
    const got = fn({ services: [t.service], role: t.role, kind: "make",
      query: j(t.task), root });
    const res = got.map((p) => p.path);
    const ok = (p) => t.expect.some((e) => new RegExp(j(e)).test(p));
    const hit = res.filter(ok).length;
    return { service: t.service, role: t.role, returned: res.length,
      relevant: hit, precision: res.length ? hit / res.length : 0,
      off: res.filter((p) => !ok(p)) };
  });
  const mean = rows.reduce((n, r) => n + r.precision, 0) / rows.length;
  return { rows, mean, min: ev.minPrecision };
}
