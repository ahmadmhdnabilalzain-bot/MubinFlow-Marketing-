// The host's next pass over a search order the client approved, on the
// records folder the app under test reads: the host's own doors
// (`searchDoors`) and the jobs table's own tick, the pair the live runner
// joins (packages/host-prod/src/order-machines.ts). The model is a
// stand-in: nothing here asks one.
import { readFileSync } from "node:fs";
import { searchDoors } from "@payroll/marketing-host-prod";
import { fileRecords, tickSearchOrder, type SearchOrder,
  type SearchPorts } from "@payroll/marketing-worker-service";

export async function hostPass(folder: string, out: string,
  client = "demo-bakery", id = "S1") {
  const approvals = JSON.parse(readFileSync(new URL(
    "../../../../org/approvals.json", import.meta.url), "utf8"));
  const rules = { seat: approvals.matters.performance.seat as string };
  const records = fileRecords(folder);
  const o = await records.get<SearchOrder>("search-order",
    `${client}/${id}`);
  if (!o) throw new Error("no such order");
  const at = new Date().toISOString();
  const sent: { key: string; kind: string; en: string; ar: string;
    link?: string }[] = [];
  const ports: SearchPorts = {
    ...searchDoors({ ask: async () => "", out, store: {} as never }),
    tell: async (_o, key, kind, line, _at, link) => {
      sent.push({ key, kind, ...line, ...(link ? { link } : {}) });
    } };
  await tickSearchOrder(o, ports, at, rules);
  if (!o.done.includes("handover")) {
    throw new Error(o.stuck ?? `stopped at ${o.done.at(-1)}`);
  }
  await records.put("search-order", `${client}/${id}`, o);
  for (const m of sent) {
    await records.put("client-message", `${client}/${m.key}`,
      { client, at, queued: true, ...m });
  }
}
