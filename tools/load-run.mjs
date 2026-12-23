// Load harness (W-CAPACITY): drives the real queue under a virtual
// clock with fake vendors that wait as long as the inputs say, for 1,
// 5, 10, 20 and 50 social clients paying in one hour plus website and
// logo orders. Prints the time to a finished month, the queue wait and
// the busiest resource. Free: no paid call, no real order.
//   node --import tsx tools/load-run.mjs [--clients 1,5,10]
//     [--config today|fixed] [--instances n] [--slots n] [--video n]
//     [--tier start|build|scale] [--model] [--sweep]
import { defaultInputs } from "./lib/capacity-inputs.mjs";
import { scenarioOrders, monthHours } from "./lib/capacity-orders.mjs";
import { runScenario, limiting } from "./lib/capacity.mjs";
import { pathToFileURL } from 'node:url';

const H = 3_600_000;

/** The two settings under comparison: what ships today and the fix. */
export const CONFIGS = {
  today: { parallel: false, lend: 0, perClient: { "agent-run": 6,
    "finish-act": 2 }, slotsPerInstance: 4 },
  fixed: { parallel: true, lend: 12, perClient: { "agent-run": 6,
    "finish-act": 6 }, slotsPerInstance: 16 },
};

/** Inputs for a named config; overrides are applied last. */
export function inputsFor(name, over = {}) {
  const c = CONFIGS[name], inp = defaultInputs(over.tier);
  inp.perClient = { ...c.perClient };
  inp.slotsPerInstance = over.slots ?? c.slotsPerInstance;
  inp.instances = over.instances ?? 1;
  if (over.video) {
    inp.vendors.video = { inflight: over.video, perMin: over.video * 8 };
  }
  return { inp, policy: { parallel: c.parallel, lend: c.lend } };
}

const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];

/** One scenario on the real queue (or the model with `model`). */
export async function scenario(n, name, over = {}) {
  const { inp, policy } = inputsFor(name, over);
  const orders = scenarioOrders(n);
  let sim, waits, ended;
  if (over.model) {
    sim = runScenario(orders, inp, policy);
    waits = sim.stat.queueWait.map((ms, i) => ({ ms, client: String(i) }));
  } else {
    const { runReal } = await import("./lib/load-engine.mjs");
    sim = await runReal(orders, inp, policy);
    waits = sim.waitsOfUnits;
    ended = sim.ended;
  }
  return { ...report(n, name, inp, orders, sim, waits, over.model),
    ended };
}

function report(n, name, inp, orders, sim, waits, model) {
  const months = monthHours(sim, orders);
  const end = Math.max(...sim.finish.values());
  const span = end - Math.min(...orders.map((o) => o.paidAtMs));
  const busy = model ? sim.stat.busy : sim.stat.busy;
  const rows = limiting({ stat: { busy, wait: sim.stat.wait ?? {},
    slotMs: sim.stat.slotMs } }, inp, span);
  const w = waits.map((x) => x.ms).sort((a, b) => a - b);
  return { clients: n, config: name, instances: inp.instances,
    slots: inp.slotsPerInstance, months, spanH: span / H,
    queueWaitMin: { p50: pct(w, 0.5) / 60000, p95: pct(w, 0.95) / 60000,
      max: w[w.length - 1] / 60000 }, busiest: rows.slice(0, 3),
    units: waits.length };
}

function endNote(ended) {
  if (!ended) return "";
  const bad = ended.filter((e) => e.state !== "done");
  const lost = ended.reduce((a, e) => a + e.lost, 0);
  return bad.length || lost ? `  NOT CLEAN: ${JSON.stringify(ended)}`
    : "  all units done, none lost";
}

export function line(r) {
  const m = r.months, b = r.busiest[0];
  return `${String(r.clients).padStart(3)} clients  ${r.config.padEnd(5)}`
    + `  inst ${r.instances} x ${r.slots} slots  month p50 `
    + `${m.p50.toFixed(1)} h  p95 ${m.p95.toFixed(1)} h  max `
    + `${m.max.toFixed(1)} h  queue wait p50 ${r.queueWaitMin.p50.toFixed(1)}`
    + ` min p95 ${r.queueWaitMin.p95.toFixed(1)} min  busiest ${b.res} `
    + `${(b.use * 100).toFixed(0)}%${endNote(r.ended)}`;
}

function args(argv) {
  const o = { clients: [1, 5, 10, 20, 50], configs: ["today", "fixed"] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    if (a === "--clients") { o.clients = v.split(",").map(Number); i++; }
    else if (a === "--config") { o.configs = v.split(","); i++; }
    else if (a === "--instances") { o.instances = Number(v); i++; }
    else if (a === "--slots") { o.slots = Number(v); i++; }
    else if (a === "--tier") { o.tier = v; i++; }
    else if (a === "--video") { o.video = Number(v); i++; }
    else if (a === "--model") o.model = true;
    else if (a === "--sweep") o.sweep = true;
  }
  return o;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const o = args(process.argv);
  if (o.sweep) {
    const { sweep, sweepLine } = await import("./lib/capacity-sweep.mjs");
    for (const r of sweep()) console.log(sweepLine(r));
    process.exit(0);
  }
  for (const name of o.configs) for (const n of o.clients) {
    const t = Date.now();
    const r = await scenario(n, name, o);
    console.log(line(r), ` (${Math.round((Date.now() - t) / 1000)} s)`);
  }
}
