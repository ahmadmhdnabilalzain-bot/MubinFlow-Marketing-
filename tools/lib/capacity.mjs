// How soon would a new month be ready, given the work in the queue and
// the vendor limits. `earliestReady` is what W-SOCIAL-CALENDAR calls
// before it takes an order; `runScenario` is the same model run for a
// whole set of orders (docs/plan/capacity.md).
import { capOf, defaultInputs } from "./capacity-inputs.mjs";
import { Sim } from "./capacity-sim.mjs";

const H = 3_600_000;
export const POLICY = { parallel: true, lend: 12 };

/** Runs orders `{id, client, kind, pkg, paidAtMs}` to their ends. */
export function runScenario(orders, inp = defaultInputs(),
  policy = POLICY) {
  const sim = new Sim(inp, policy);
  for (const o of orders) sim.add(o);
  sim.go();
  return sim;
}

/** The earliest moment a month paid for at `nowMs` is ready, given the
 * open orders (replayed from their payment) and the limits in `inp`.
 * Also the first publishing day rule 4wm allows: 72 h after payment,
 * or 72 h after the month is ready when that is later than 24 h. */
export function earliestReady({ nowMs, pkg, open = [], inputs,
  policy }) {
  const inp = inputs ?? defaultInputs();
  const mine = { id: "new", client: "new", kind: "social", pkg,
    paidAtMs: nowMs };
  const sim = runScenario([...open, mine], inp, policy ?? POLICY);
  const readyMs = sim.finish.get("new");
  const within = readyMs - nowMs <= 24 * H;
  return { readyMs, hours: (readyMs - nowMs) / H, within24h: within,
    firstDayMs: within ? nowMs + 72 * H : readyMs + 72 * H };
}

/** Which resource limits a set of orders: busy time over what it could
 * give in the span, and the time steps spent waiting for it. */
export function limiting(sim, inp, spanMs) {
  const rows = Object.entries(sim.stat.busy).map(([res, ms]) => {
    const cap = res === "publish" ? 1 : capOf(res, inp);
    return { res, use: ms / (cap * spanMs), cap,
      waitH: (sim.stat.wait[res] ?? 0) / H };
  });
  const slots = inp.instances * inp.slotsPerInstance;
  const held = sim.stat.slotMs ?? Object.values(sim.stat.busy)
    .reduce((a, b) => a + b, 0) + Object.values(sim.stat.wait)
    .reduce((a, b) => a + b, 0);
  rows.push({ res: "queue slots", use: held / (slots * spanMs),
    cap: slots, waitH: 0 });
  return rows.sort((a, b) => b.use - a.use);
}
