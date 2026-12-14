// Schedule risk simulation. Usage:
//   node schedule-sim.mjs plan.json [--runs N] [--seed N] [--due D]
// plan.json: {"tasks":[{"id":"a","o":2,"m":3,"p":5,"after":[]}]}
// o, m, p: optimistic, most likely, pessimistic working days.
// Each run draws every duration from a triangular spread, walks the
// network and records the finish day. Output: the day reached with
// 50, 80 and 90 per cent confidence, the single-point finish from the
// most likely values, the chance of meeting --due, and for each task
// the share of runs in which it sat on the longest path.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function triangular(o, m, p, u) {
  if (p === o) return o;
  const c = (m - o) / (p - o);
  return u < c
    ? o + Math.sqrt(u * (p - o) * (m - o))
    : p - Math.sqrt((1 - u) * (p - o) * (p - m));
}

export function order(tasks) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const seen = new Map();
  const out = [];
  const visit = (id, trail) => {
    if (seen.get(id) === 2) return;
    if (seen.get(id) === 1) {
      throw new Error(`cycle through ${[...trail, id].join(" > ")}`);
    }
    const t = byId.get(id);
    if (!t) throw new Error(`unknown predecessor ${id}`);
    seen.set(id, 1);
    for (const d of t.after ?? []) visit(d, [...trail, id]);
    seen.set(id, 2);
    out.push(t);
  };
  for (const t of tasks) visit(t.id, []);
  return out;
}

function check(t) {
  const ok = t.o <= t.m && t.m <= t.p && t.o >= 0;
  if (!ok) throw new Error(`task ${t.id}: need 0 <= o <= m <= p`);
}

function walk(seq, draw) {
  const end = new Map();
  const via = new Map();
  for (const t of seq) {
    let start = 0;
    for (const d of t.after ?? []) {
      if (end.get(d) > start) { start = end.get(d); via.set(t.id, d); }
    }
    end.set(t.id, start + draw(t));
  }
  let last = null;
  for (const [id, e] of end) if (!last || e > end.get(last)) last = id;
  const path = [];
  for (let id = last; id; id = via.get(id)) path.push(id);
  return { finish: end.get(last), path };
}

const at = (xs, q) => xs[Math.min(xs.length - 1, Math.ceil(q * xs.length) - 1)];

export function simulate(plan, opts = {}) {
  const runs = opts.runs ?? 10000;
  const rand = rng(opts.seed ?? 1);
  plan.tasks.forEach(check);
  const seq = order(plan.tasks);
  const single = walk(seq, (t) => t.m).finish;
  const finishes = [];
  const crit = new Map(seq.map((t) => [t.id, 0]));
  for (let i = 0; i < runs; i++) {
    const r = walk(seq, (t) => triangular(t.o, t.m, t.p, rand()));
    finishes.push(r.finish);
    for (const id of r.path) crit.set(id, crit.get(id) + 1);
  }
  finishes.sort((x, y) => x - y);
  const hit = opts.due == null ? null
    : finishes.filter((f) => f <= opts.due).length / runs;
  return {
    runs, single,
    p50: at(finishes, 0.5), p80: at(finishes, 0.8), p90: at(finishes, 0.9),
    chanceOfDue: hit,
    criticality: Object.fromEntries(
      [...crit].map(([k, v]) => [k, v / runs])),
  };
}

const r1 = (x) => Math.round(x * 10) / 10;

export function report(s) {
  const lines = [
    `single-point finish (most likely values): day ${r1(s.single)}`,
    `50% confidence: day ${r1(s.p50)}`,
    `80% confidence: day ${r1(s.p80)}`,
    `90% confidence: day ${r1(s.p90)}`,
  ];
  if (s.chanceOfDue != null) {
    lines.push(`chance of finishing by the due day: `
      + `${Math.round(s.chanceOfDue * 100)}%`);
  }
  const rank = Object.entries(s.criticality)
    .sort((a, b) => b[1] - a[1]);
  for (const [id, c] of rank) {
    lines.push(`critical in ${Math.round(c * 100)}% of runs: ${id}`);
  }
  return lines.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const opt = (k) => a.includes(k) ? Number(a[a.indexOf(k) + 1]) : undefined;
  const plan = JSON.parse(fs.readFileSync(a[0], "utf8"));
  console.log(report(simulate(plan, {
    runs: opt("--runs"), seed: opt("--seed"), due: opt("--due") })));
}
