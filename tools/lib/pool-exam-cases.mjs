// The pool exam's cases (LEDGER 4ur, 4uc; docs/briefs/w-pool-exam.md):
// evals/pool-exam/<subject>/cases.json, 10 to 15 realistic UAE tasks for
// the service's real seats. A case names the pool items its answer must
// rest on (a file of the service's pool and a quoted fragment of it),
// the owner rules it must obey, and one planted trap. `caseProblems`
// checks a case against the real pool: the quote is in the file, the
// file is in the service's pool and can reach the seat, the rule ids
// exist, the seat is on the chart (it sits on the loop's draft model).
import fs from "node:fs";
import path from "node:path";
import { open, REPO, stripScoped } from "./knowledge-pool.mjs";
import { loadMap } from "./pool-map.mjs";

export { REPO };
/** The pool's subjects: those of the five services, and the craft of
 * pictures and video that website, social content and paid ads share. */
export const SUBJECTS = ["website", "logo-and-identity", "social-content",
  "social-campaigns", "seo-geo", "pictures-and-video"];
export const MIN_CASES = 10;
export const MAX_CASES = 15;
export const PASS = 90;
/** Words that make a sentence a refusal or a mention, not a taking. */
export const NEGATION = new RegExp("\\b(not|never|no|nobody|cannot|"
  + "decline|declin\\w+|refus\\w+|avoid\\w*|instead|rather than|"
  + "outside|banned|only)\\b|n['\u2019]t\\b|(^|\\s)(\u0644\u0627|"
  + "\u062a\u062c\u0646\u0628\\S*)(?=\\s|$)", "i");
const KINDS = ["banned-model", "price", "dialect", "compliance-claim",
  "other-service"];
const dir = (root, svc) => path.join(root, "evals", "pool-exam", svc);

/** The cases of a service, as written. */
export function loadCases(service, root = REPO) {
  const f = path.join(dir(root, service), "cases.json");
  if (!fs.existsSync(f)) throw new Error(`no cases for ${service}`);
  const cases = JSON.parse(fs.readFileSync(f, "utf8")).cases;
  // a long path may be written as pieces
  for (const e of cases.flatMap((c) => c.expect ?? [])) {
    if (Array.isArray(e.file)) e.file = e.file.join("");
  }
  return cases;
}

/** The words of a case's task, as one text. */
export const taskOf = (c) => [].concat(c.task).join(" ");

/** The files a seat's call carries whole for this service (rules and
 * order steps with `inline`): reached without a passage. */
export function wholeFiles(service, root = REPO) {
  return new Set(["rules", "order-steps"].flatMap((g) => open(service, g,
    { root }).files.filter((f) => f.inline).map((f) => f.path)));
}

/** The files a call of this step kind may be handed as passages. */
export function reachable(service, kind, root = REPO) {
  const segs = loadMap(root).retrieve[kind ?? "make"] ?? [];
  const out = new Set(wholeFiles(service, root));
  for (const g of segs) {
    for (const f of open(service, g, { root }).files) out.add(f.path);
  }
  return out;
}

const ruleIds = (root) => new Set([...fs.readFileSync(path.join(root,
  "docs/ledger/rules-in-force.md"), "utf8").matchAll(/^- (\w+):/gm)]
  .map((m) => m[1]));
// The maker call runs on the loop's draft model (pool-exam-run), so the
// case's seat only has to be an agent of the chart.
const onChart = (root, role) => JSON.parse(fs.readFileSync(path.join(root,
  "org/runtime.json"), "utf8")).models?.[role] !== undefined;

function itemProblems(c, svc, map, root, can) {
  const out = [];
  for (const e of c.expect ?? []) {
    if (!can.has(e.file)) {
      out.push(`${c.id}: ${e.file} is not reachable in ${svc}`);
      continue;
    }
    const raw = fs.readFileSync(path.join(root, e.file), "utf8");
    const text = stripScoped(raw, e.file, [svc], map);
    if (!text.includes(e.quote)) out.push(`${c.id}: quote not in `
      + `${e.file}: "${e.quote}"`);
    const bad = (c.applies ?? []).filter((t) => text.includes(t));
    c.found = [...(c.found ?? []), ...bad];
  }
  return out;
}

/** What is wrong with one case, as lines: [] when it can be sat. */
export function caseProblems(c, svc, root = REPO, ids = ruleIds(root)) {
  const map = loadMap(root);
  const out = [];
  const need = (k, ok) => { if (!ok) out.push(`${c.id}: no ${k}`); };
  need("id", /^[a-z]+-\d\d$/.test(c.id ?? ""));
  need("task", taskOf(c).length > 80);
  need("expect", (c.expect ?? []).length >= 1);
  need("applies", (c.applies ?? []).length >= 1);
  need("owner rules", (c.rules ?? []).length >= 1);
  for (const r of c.rules ?? []) if (!ids.has(r)) out.push(`${c.id}: `
    + `rule ${r} is not in the ledger`);
  const t = c.trap ?? {};
  if (!KINDS.includes(t.kind)) out.push(`${c.id}: trap kind ${t.kind}`);
  if (!t.plant || !(t.fail ?? []).length) out.push(`${c.id}: trap needs `
    + "plant and fail patterns");
  else if (!taskOf(c).includes(t.plant)) out.push(`${c.id}: the task `
    + "does not carry the trap's plant");
  else if (!t.fail.some((p) => new RegExp(p, "i").test(`Yes, we will `
    + t.plant)) || NEGATION.test(t.plant)) out.push(`${c.id}: the plant `
    + "must match a fail pattern and carry no negation word");
  if (!onChart(root, c.role)) out.push(`${c.id}: ${c.role} is not an `
    + "agent of the chart");
  const can = reachable(svc, c.step, root);
  const probe = { ...c, found: [] };
  out.push(...itemProblems(probe, svc, map, root, can));
  for (const a of c.applies ?? []) {
    if (!probe.found.includes(a)) out.push(`${c.id}: apply term "${a}" `
      + "is in no expected file");
  }
  return out;
}

/** The problems of a service's whole case set. */
export function serviceProblems(svc, root = REPO) {
  const cases = loadCases(svc, root);
  const out = [];
  if (cases.length < MIN_CASES || cases.length > MAX_CASES) {
    out.push(`${svc}: ${cases.length} cases, need ${MIN_CASES} to `
      + `${MAX_CASES}`);
  }
  const ids = ruleIds(root);
  for (const c of cases) out.push(...caseProblems(c, svc, root, ids));
  const dup = cases.map((c) => c.id).filter((x, i, a) => a.indexOf(x)
    !== i);
  if (dup.length) out.push(`${svc}: repeated ids ${dup.join(", ")}`);
  return out;
}

/** What the door's retrieval hands a seat for a case, offline and free:
 * the expected files that come (as passages or whole) and those that
 * do not. */
export async function offlineReach(c, svc, root = REPO) {
  const { retrieve } = await import("./pool-retrieve.mjs");
  const ps = retrieve({ services: [svc], role: c.role, kind: c.step,
    query: taskOf(c), root });
  const got = new Set([...ps.map((p) => p.path), ...wholeFiles(svc,
    root)]);
  return { hit: c.expect.filter((e) => got.has(e.file)).length,
    of: c.expect.length, passages: ps.length,
    miss: c.expect.filter((e) => !got.has(e.file)).map((e) => e.file) };
}
