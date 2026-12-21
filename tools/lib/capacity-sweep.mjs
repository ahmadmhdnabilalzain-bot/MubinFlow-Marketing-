// What each extra instance, slot or vendor limit buys: the model run
// for 50 social clients paying in one hour, one setting changed at a
// time from the fixed configuration (`--sweep` of tools/load-run.mjs).
import { defaultInputs, modelRow } from "./capacity-inputs.mjs";
import { limiting, runScenario } from "./capacity.mjs";
import { monthHours, scenarioOrders } from "./capacity-orders.mjs";

const POLICY = { parallel: true, lend: 12 };

function base(change) {
  const inp = defaultInputs();
  inp.perClient = { "agent-run": 6, "finish-act": 6 };
  inp.slotsPerInstance = 16;
  change(inp);
  return inp;
}

/** One row: the months of 50 clients under `change`. */
export function row(label, change, n = 50) {
  const inp = base(change), orders = scenarioOrders(n);
  const sim = runScenario(orders, inp, POLICY);
  const m = monthHours(sim, orders);
  const first = Math.min(...orders.map((o) => o.paidAtMs));
  const span = Math.max(...sim.finish.values()) - first;
  const top = limiting(sim, inp, span).slice(0, 2).map((r) =>
    `${r.res} ${(r.use * 100).toFixed(0)}%`).join(", ");
  return { label, p50: m.p50, p95: m.p95, max: m.max, top };
}

const video = (n) => (x) => {
  x.instances = 4; x.slotsPerInstance = 32;
  x.vendors.video.inflight = n; x.vendors.video.perMin = n * 8;
};

export const SWEEPS = [
  ["1 instance x 16 slots", (x) => { x.instances = 1; }],
  ["2 instances x 16", (x) => { x.instances = 2; }],
  ["3 instances x 16", (x) => { x.instances = 3; }],
  ["4 instances x 16", (x) => { x.instances = 4; }],
  ["2 instances x 32", (x) => { x.instances = 2;
    x.slotsPerInstance = 32; }],
  ["4 instances x 32 (video 10 in flight)", video(10)],
  ["4 x 32, video 20 in flight", video(20)],
  ["4 x 32, video 30 in flight", video(30)],
  ["4 x 32, video 40 in flight", video(40)],
  ["4 x 32, video 40, Start model tier", (x) => { video(40)(x);
    x.tier = "start"; x.model = modelRow("start"); }],
  ["4 x 32, video 40, 1 Chromium + 1 ffmpeg each", (x) => { video(40)(x);
    x.chromiumPerInstance = 1; x.ffmpegPerInstance = 1; }],
];

export function sweep(n = 50) {
  return SWEEPS.map(([label, change]) => row(label, change, n));
}

export const sweepLine = (r) => `${r.label.padEnd(44)} p50 `
  + `${r.p50.toFixed(1).padStart(5)} h  p95 ${r.p95.toFixed(1)
    .padStart(5)} h  max ${r.max.toFixed(1).padStart(5)} h  | ${r.top}`;
