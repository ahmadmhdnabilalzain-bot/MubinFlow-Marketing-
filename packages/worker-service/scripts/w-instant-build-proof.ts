// Live proof of the instant build (LEDGER 4xm): a website order runs
// through the real order job (ordersOf), payment to approval, on
// recorded stand-ins for every paid step (nothing is spent, nothing
// is sent). Each step takes the minutes recorded below on a stand-in
// clock; the website build is made slow to show the flag to the lead.
// After every move it prints the client's messages and the progress
// bar's row, read through the app's own progress maths.
// Run: npx tsx scripts/w-instant-build-proof.ts > the proof file.
import { ordersOf } from "../src/website-order";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { SERVICE_DEFAULTS } from "../src/settings";
import { JOBS } from "../src/jobs-table";
import { PAID_STEPS, isClientStep } from "../src/order-steps";
import { loadTable } from "../src/step-times";
import { orderClockOf } from "../src/order-clock";
import { clockOf } from "../../../apps/web/src/lib/job-clock";
import type { StageFacts } from "../../../apps/web/src/lib/job-stage";
import type { JobEnv } from "../src/jobs";
import type { OrderState, WebsiteOrderPorts } from "../src/types";

const LADDER = ["payment", "council-record", "website-concept",
  "concept-preview", "website-concept-pictures", "pick", "website-visuals",
  "website-design", "website-motion", "website-build", "approve"];
// recorded stand-in minutes per automatic step; the build runs slow
const TOOK: Record<string, number> = { "council-record": 4,
  "website-concept": 9, "concept-preview": 3,
  "website-concept-pictures": 6, "website-visuals": 8,
  "website-design": 11, "website-motion": 5, "website-build": 70 };

let clock = Date.parse("2026-12-21T09:00:00Z"), i = 0;
const iso = () => new Date(clock).toISOString();
const ports: WebsiteOrderPorts = {
  orders: async () => ["o1"],
  state: async (): Promise<OrderState> => i >= LADDER.length
    ? { step: "done", done: true }
    : { step: LADDER[i]!, ahead: LADDER.slice(i + 1) },
  maySpend: async () => ({ ok: true }),
  run: async (_c, _o, step) => {
    clock += (TOOK[step] ?? 0) * 60_000; i++;
    order = await orderClockOf(records, "demo", iso());
    console.log(`  step done: ${step.padEnd(26)} ${bar()}`);
    return { ok: true };
  },
};
const records = memoryRecords();
const env = { records, settings: SERVICE_DEFAULTS, owner: "proof",
  ports: {}, host: { run: {}, ports: {
    notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } } as unknown as JobEnv;
const row = JOBS.find((j) => j.id === "website-order")!;
const kind = { record: "website-order", ports, isClient: isClientStep,
  paid: PAID_STEPS, now: () => clock };

let order: Awaited<ReturnType<typeof orderClockOf>> = null;
const facts = (): StageFacts => ({ paid: i > 0, documentsIn: false,
  built: i > 9, checked: i > 9, live: false,
  buildStarted: order?.stage === "building" });
const bar = () => {
  const p = clockOf(facts(), { now: iso(), order });
  return `BAR ${p.current} ${p.done}/${p.total} `
    + (p.waiting ? "YOUR TURN (no time shown) " : `left=${p.left}min `)
    + `${p.percent}% slower=${p.slower}`;
};
const seen = new Set<string>();
async function show(label: string) {
  order = await orderClockOf(records, "demo", iso());
  console.log(`\n-- ${label} (stand-in time ${iso().slice(11, 16)} UTC) --`);
  for (const m of await queuedMessages(records, "demo")) {
    if (seen.has(m.key)) continue;
    seen.add(m.key);
    console.log(`MSG ${m.key}\n    EN: ${m.en}\n    AR: ${m.ar}`);
  }
  console.log(bar());
}
const tick = () => ordersOf(env, row, kind, "demo", iso(), "Asia/Dubai");

await show("before the first tick");
console.log("RAN", JSON.stringify(await tick())); await show("tick 1");
for (const label of ["client pays", "client picks a concept",
  "client approves the site"]) {
  while (isClientStep(LADDER[i] ?? "") === false && i < LADDER.length) {
    console.log("RAN", JSON.stringify(await tick())); await show("tick");
  }
  if (i >= LADDER.length) break;
  console.log(`\n>> ${label}`); i++; clock += 120_000;
  console.log("RAN", JSON.stringify(await tick())); await show(label);
}
console.log("\nTABLE after the run", JSON.stringify(await loadTable(records)));
console.log("LEAD ALERTS (triage records)");
for (const t of await records.list("triage")) {
  console.log(`  ${t.key}: ${JSON.stringify(t.value)}`);
}
console.log("CLIENT SAW A FAILURE LINE:", (await queuedMessages(records))
  .some((m) => /fail|error|late|delay/i.test(m.en)));
