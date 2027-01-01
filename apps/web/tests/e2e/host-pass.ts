// The host's search machine over the records folder the app under test
// reads: `searchMachine` itself takes the verified payment, and the jobs
// table's own run carries the order on, as on the live host (packages/
// host-prod/src/order-machines.ts). The audits read a site served here
// and the messages go to the real outbox; only the seat is a stand-in.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { searchDoors, searchMachine } from "@payroll/marketing-host-prod";
import { fileRecords, recordSearchStep, runJobs, startSearchOrder }
  from "@payroll/marketing-worker-service";
import { jobsEnv }
  from "../../../../packages/host-prod/src/runner-steps";
import { freshDb, host } from "../../../../packages/host-prod/tests/kit";

const PAGE = "<!doctype html><html lang='en'><head><title></title></head>"
  + "<body><h1>Demo Bakery</h1><p>Bread in Dubai.</p></body></html>";

async function site() {
  const s = createServer((q, r) => {
    const home = q.url === "/";
    r.writeHead(home ? 200 : 404, { "content-type": "text/html" })
      .end(home ? PAGE : "");
  });
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const { port } = s.address() as { port: number };
  return { url: `http://127.0.0.1:${port}/`, close: () => s.close() };
}

/** A search order read back and not yet paid, and the host over it. */
export async function searchHost(folder: string, out: string,
  client = "demo-bakery", id = "S1") {
  const approvals = JSON.parse(readFileSync(new URL(
    "../../../../org/approvals.json", import.meta.url), "utf8"));
  const rules = { seat: approvals.matters.performance.seat as string };
  const h = await host(await freshDb()), served = await site();
  const records = fileRecords(folder);
  await startSearchOrder(records, client, id, served.url, false,
    undefined, ["en", "ar"]);
  for (const step of ["brief", "readback"]) {
    const r = await recordSearchStep(records, client, id, step, "yes");
    if (!r.ok) throw new Error(`${step}: ${r.why}`);
  }
  const ports = searchDoors({ out, store: h.ports.store, allowLocal: true,
    gapMs: 0, ask: async () => '{"verdict":"approved","notes":[]}' });
  const wiring = { search: { ports, rules } } as never;
  const run = async (c: string, at: string) => {
    const ran = await runJobs(
      { ...jobsEnv(h, wiring, "w"), records }, c, at);
    const bad = ran.filter((x) => x.slot === "error"
      || x.job.startsWith("search-order") && x.state === "gave-up");
    if (bad.length) throw new Error(bad.map((x) => x.why).join("; "));
    return ran.map((x) => x.slot);
  };
  const machine = searchMachine(records, run);
  return { close: served.close,
    /** The verified payment, as the call-back hands it on. */
    pay: () => machine.paid({ client, order: id,
      at: new Date().toISOString(),
      event: { id: "pay-1", amountFils: 120_000 } }),
    /** The clock's next run. */
    next: () => run(client, new Date().toISOString()),
    told: async () => (await records.list<{ client: string; en: string }>(
      "client-message")).map((m) => m.value.en) };
}
