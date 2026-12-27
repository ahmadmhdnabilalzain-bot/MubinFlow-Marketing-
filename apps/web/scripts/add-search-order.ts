// Adds to a service-records folder a search order that waits for the
// client: audited, written, approved by the senior seat and shown, with
// its preview mail in the outbox. Usage:
//   tsx scripts/add-search-order.ts <records folder> [client] [order]
import { readFileSync } from "node:fs";
import {
  fileRecords, newSearchOrder, searchPreviewLink, tickSearchOrder,
  type SearchPorts,
} from "@payroll/marketing-worker-service";
import { marketingClientLine } from "@payroll/contract";

const [folder, client = "demo-bakery", id = "S1"] = process.argv.slice(2);
if (!folder) throw new Error("usage: add-search-order.ts <folder>");
const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string };
const ev = [{ url: "https://demo-bakery.example/" }];
const F: Record<string, { id: string; level: "high" | "medium";
  owner: string; count: number; evidence: typeof ev }[]> = {
  "audit-technical": [{ id: "redirect-chain", level: "medium",
    owner: "seo-specialist", count: 3, evidence: ev }],
  "audit-onpage": [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 2, evidence: ev }],
  "audit-local": [{ id: "hreflang-missing", level: "medium",
    owner: "seo-specialist", count: 1, evidence: ev }],
  "audit-geo": [{ id: "ai-no-jsonld", level: "medium",
    owner: "seo-specialist", count: 1, evidence: [] }] };
const records = fileRecords(folder);
const at = new Date(Date.now() - 3_600_000).toISOString();
const said: { key: string; kind: string; link?: string }[] = [];
const ports: SearchPorts = {
  audit: async (s) => F[s] ?? [],
  approve: async (_s, seat) => ({ seat, verdict: "approved", at: "",
    notes: [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
  seen: async (_o, work) => ({ brief: "A sample brief.",
    client: "A sample client's words.", work }),
  tell: async (_o, key, kind, _l, _a, link) => {
    said.push({ key, kind, ...(link ? { link } : {}) });
  } };
const o = newSearchOrder(id, client, "https://demo-bakery.example/", false,
  undefined, ["en", "ar"]);
o.done.push("brief", "readback", "payment"); o.paid = true;
await tickSearchOrder(o, ports, at, rules);
await records.put("search-order", `${client}/${id}`, o);
const line = marketingClientLine("search.msg.preview", { hours: 48 });
for (const m of said) {
  await records.put("client-message", `${client}/${m.key}`, { client,
    key: m.key, kind: m.kind, at, ...line, queued: true,
    link: searchPreviewLink(o) });
}
console.log(`search order ${id} of ${client}: waiting at ${o.done.at(-1)}`);
