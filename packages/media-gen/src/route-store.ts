// Stores what a routed tool made, with the evidence record beside it,
// as `index.ts` does for a sheet. The record holds no prompt, no key
// and no one's name.
import { marketingOk } from "@payroll/marketing/marketing";
import { createHash } from "node:crypto";
import type { GeneratingMediaOptions, ProviderId } from "./types";

export type RoutedRecord = {
  record: "made-content"; version: 1; made: true; tool: string;
  provider: ProviderId; model: string; resultHash: string;
  cost: number; costBasis: "by table"; currency: "USD";
  priceTableReadAt: string; at: string; units: string;
};

/** Puts the file and its record in Files; the file may be lost. */
export async function storeRouted(o: GeneratingMediaOptions,
  client: string, m: { tool: string; provider: ProviderId; model: string;
    bytes: Uint8Array; extension: string; cost: number; readAt: string;
    at: string; units: string }) {
  const lost = { ok: false as const, code: "render-refused" as const,
    message: "the provider billed and made the file, but it could not be "
      + "stored: the file is lost and the money is spent",
    charged: { cost: m.cost, costBasis: "by table" as const } };
  const put = await o.files.put(client, { purpose: "media",
    bytes: m.bytes, extension: m.extension });
  if (!put.ok) return lost;
  const rec: RoutedRecord = { record: "made-content", version: 1,
    made: true, tool: m.tool, provider: m.provider, model: m.model,
    resultHash: createHash("sha256").update(m.bytes).digest("hex"),
    cost: m.cost, costBasis: "by table", currency: "USD",
    priceTableReadAt: m.readAt, at: m.at, units: m.units };
  const ev = await o.files.put(client, { purpose: "evidence",
    extension: "json", bytes: new TextEncoder().encode(
      JSON.stringify(rec)) });
  if (!ev.ok) return lost;
  return marketingOk({ result: put.ref, actualCost: m.cost,
    costBasis: "by table" as const,
    provenance: ev.ref, hash: rec.resultHash });
}
