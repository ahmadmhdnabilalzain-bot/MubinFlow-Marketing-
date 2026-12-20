// The delivery of a finished site as a zip, on the host (LEDGER 4qt):
// the package's own delivery, with the zip kept in the host's durable
// zip folder (see zip-store). The flow calls this when a client with
// no host has a built site.
import {
  marketingDeliverZip, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";
import { keepZip } from "./zip-store";

type Site = { path: string; bytes: Uint8Array }[];

export async function deliverSiteZip(k: HostKit, i: { client: string;
  job: string; version: number; name: string; files: Site }) {
  const env: MarketingJobEnv = { store: k.ports.store,
    now: () => new Date().toISOString() };
  return marketingDeliverZip(env, { kind: "system", id: "delivery" },
    { ...i, keep: (_name, bytes) => keepZip(i.client, bytes) });
}
