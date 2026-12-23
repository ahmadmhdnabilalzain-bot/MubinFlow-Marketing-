// Bookings and orders live in the production host's database; on a
// development host there is none, and the pages say so.
import type { ProdHost } from "@payroll/marketing-host-prod";
import { kit } from "./host";
import { loadServer } from "./load";

type Module = typeof import("./commerce-node");

export async function commerce():
Promise<{ h: ProdHost; m: Module } | null> {
  const k = await kit();
  if (!k.prod) return null;
  return { h: k.prod, m: await loadServer<Module>("commerce-node.ts") };
}
