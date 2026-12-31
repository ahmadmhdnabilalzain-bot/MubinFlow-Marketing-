// The lock and the build start, live (LEDGER 4rn, 4kg): the client
// picks and changes the pick through the app's own function, the job
// of the clock ticks before and after the lock, and the order takes
// the locked pick and goes on to its next step. The store, the pick
// functions, the order port and the job are the real ones; the flow's
// paid calls are a recording stub, so nothing is spent.
// Usage: tsx scripts/u5-lock-run.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { jobWorld, CLIENT } from "../tests/job-world";
import { payOrder, seedPreviews } from "../tests/concept-seed";
import { pickConcept } from "../src/server/data/mine-concepts";
import { storePicks } from "../../../tools/lib/pick-lock.mjs";
import { websiteOrderPort } from
  "../../../tools/lib/website-order-port.mjs";
import { orderJobs } from
  "../../../packages/worker-service/src/website-order";
import { memoryRecords } from
  "../../../packages/worker-service/src/records";
import { queuedMessages } from
  "../../../packages/worker-service/src/client-messages";
import type { JobRow } from
  "../../../packages/worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from
  "../../../packages/worker-service/src/settings";

const say = (s: string) => console.log(s);
const w = await jobWorld();
await seedPreviews(w.kit, w.job);
await payOrder(w.kit, w.orderId);
const store = w.kit.ports.store;
const pick = async (concept: string) => say(`PICK ${concept}: ` +
  JSON.stringify(await pickConcept(w.owner, CLIENT, w.orderId,
    { concept, comments: `I like ${concept}` })));
await pick("idea-2");
await pick("idea-4");
const rec = async () => (await store.get(CLIENT, "concept-pick", w.job));
const show = async (why: string) => {
  const g = await rec();
  if (g.ok) say(`${why}: pick=${g.record.pick} changes=${g.record.changes}`
    + ` firstAt=${g.record.firstAt} lockedAt=${g.record.lockedAt}`);
};
await show("FILED");

const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "u5-")),
  "order.json");
fs.writeFileSync(file, JSON.stringify({ client: CLIENT, job: "client",
  jobNumber: w.job, pictures: 5, shortlist: ["idea-1", "idea-2",
    "idea-3", "idea-4", "idea-5"], brand: { kind: "existing" },
  orderVersion: 1, signed: ["website-concept", "website-concept-pictures"],
  records: [{ artifact: "council-record" }, { artifact: "website-concept" },
    { artifact: "concept-preview" },
    { artifact: "website-concept-pictures" }], spend: { cap: 5 } }));
const calls: string[] = [];
const flow = { main: async (a: string[]) => { calls.push(a[1] ?? a[0]!); } };
const makers = new Proxy({}, { get: (_t, step: string) =>
  async () => { calls.push(`maker:${step}`); return { records: [] }; } });
const clock = { at: () => new Date().toISOString() };
const port = websiteOrderPort(CLIENT, { [CLIENT]: file }, flow, false,
  makers, storePicks(store, clock.at));
const records = memoryRecords();
const e = { records, settings: SERVICE_DEFAULTS, owner: "u5",
  ports: { websiteOrders: port },
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } } as never;
const row: JobRow = { id: "website-order", agent: "project-manager",
  every: "order", hour: 0,
  what: "Take each website order forward" };
const tick = (label: string) => orderJobs(e, row, CLIENT,
  new Date().toISOString(), "Asia/Dubai").then((r) => say(
  `TICK ${label}: ${JSON.stringify(r.map((x) => [x.slot, x.state]))} `
  + `flow-calls=${JSON.stringify(calls)} order-picks=`
  + `${JSON.parse(fs.readFileSync(file, "utf8")).picks?.length ?? 0}`));
await tick("inside the five minutes");
for (const m of await queuedMessages(records)) say(`MSG EN: ${m.en}`);

const g = await rec();
if (!g.ok) throw new Error("no pick");
const old = new Date(Date.now() - 301_000).toISOString();
await store.replace(CLIENT, "concept-pick", { ...g.record, firstAt: old,
  lockedAt: new Date(Date.parse(old) + 300_000).toISOString() },
g.version);
say("CLOCK: the five minutes have passed (pick first made 5:01 ago)");
await tick("after the lock");
const o = JSON.parse(fs.readFileSync(file, "utf8"));
say("ORDER PICK: " + JSON.stringify(o.picks?.[0]));
say("ORDER SHOWN: " + JSON.stringify(o.shown?.at(-1)));
await w.kit.close();
process.exit(0);
