// Free proof of the weekly notes (S18): a made-up bakery's monthly search
// order goes through the order job on fakes, and four weeks of fixture
// Search Console facts become four notes. Nothing is sent or paid.
import { readFileSync } from "node:fs";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import { recordClientAct, recordClientStep, searchJobs,
  startSearchOrder, type SearchJobPorts } from "../src/search-jobs";
import { gateApprover, searchRules } from "../src/search-adapters";
import type { ConsoleFacts } from "../src/search-report";

const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));
// fixture facts: week 3 has no data, week 4 has clicks but no position
const FIX: Record<string, [number, number, number?]> = {
  "2026-12-21": [14, 410, 9.2], "2026-12-28": [19, 520, 8.7],
  "2027-01-11": [27, 700] };
const week: SearchJobPorts["week"] = async (_o, r): Promise<ConsoleFacts> => {
  const f = FIX[r.from];
  return f ? { state: "read", from: r.from, to: r.to, clicks: f[0],
    impressions: f[1], ...(f[2] === undefined ? {} : { position: f[2] }) }
    : { state: "read", from: r.from, to: r.to, clicks: 0, impressions: 0 };
};
const records = memoryRecords();
const ports: SearchJobPorts = { rules, week, report: async () => "r",
  audit: async (s) => s === "audit-onpage" ? [{ id: "title-missing",
    level: "high", owner: "seo-specialist", count: 1,
    evidence: [{ url: "https://demo-bakery.example/" }] }] : [],
  approve: gateApprover(), store: async () => undefined };
const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
  ports: { searchOrders: ports } as unknown as JobPorts,
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }) } } } } as never;
const row = JOBS.find((j) => j.id === "search-order")!;
const tick = (at: string) => searchJobs(e, row, "demo", at);

await startSearchOrder(records, "demo", "S1", "https://demo-bakery.example/",
  true, undefined, ["en", "ar"]);
await tick("2026-12-21T08:00:00Z");
for (const [s, p] of [["brief"], ["readback", "yes"], ["payment",
  "evt"]] as const) await recordClientStep(records, "demo", "S1", s, p);
await tick("2026-12-21T08:10:00Z");
await recordClientAct(e, "demo", "S1", "2026-12-21T09:00:00Z",
  { kind: "approve" });
await tick("2026-12-21T09:10:00Z");
for (const at of ["2026-12-27", "2026-12-28", "2027-01-04", "2027-01-11",
  "2027-01-18", "2027-01-18"]) {
  const ran = await tick(`${at}T07:00:00Z`);
  console.log(`tick ${at}: ${ran.filter((r) => r.slot.startsWith("weekly"))
    .map((r) => r.slot).join(", ") || "no weekly note due"}`);
}
for (const m of (await queuedMessages(records, "demo"))
  .filter((x) => x.key.includes("/weekly/"))) {
  console.log(`\n--- ${m.key} (${m.kind}) EN ---\n${m.en}`);
  console.log(`--- AR ---\n${m.ar}`);
}
