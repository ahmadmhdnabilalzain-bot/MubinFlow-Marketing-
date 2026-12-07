// Finishing acts: each pass of the finishing engine, with the engine,
// the device and the machine time it took. Operator-only.
import { MarketingFinishingAct } from "@payroll/contract";
import { marketingRefuse, type MarketingStoreOps } from "../ports";

/** Keeps an act; the same piece, pass and number is kept once. */
export async function marketingRecordAct(store: MarketingStoreOps,
  input: unknown) {
  const p = MarketingFinishingAct.safeParse(input);
  if (!p.success) return marketingRefuse("invalid-record",
    `fails its schema at ${p.error.issues.map((i) => i.path.join("."))}`);
  return store.create(p.data.client, "finishing-act", p.data);
}

/** A piece's acts, in key order. */
export async function marketingActsOf(store: MarketingStoreOps,
  client: string, piece: string) {
  const l = await store.list(client, "finishing-act",
    (r) => r.piece === piece);
  return l.ok ? l.records.map((x) => x.record) : [];
}
