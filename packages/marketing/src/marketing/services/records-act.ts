// Finishing acts: each pass of the finishing engine, with the engine,
// the device and the machine time it took. Operator-only.
import { marketingPieceIdOf } from "./piece-id";
import { MarketingFinishingAct } from "@payroll/contract";
import { marketingRefuse, type MarketingStoreOps } from "../ports";

/** Keeps an act; the same piece, pass and number is kept once. */
export async function marketingRecordAct(store: MarketingStoreOps,
  input: unknown) {
  const p = MarketingFinishingAct.safeParse(input);
  if (!p.success) return marketingRefuse("invalid-record",
    `fails its schema at ${p.error.issues.map((i) => i.path.join("."))}`);
  const act = p.data.act === "export" || p.data.act === "export-picture"
    ? await versioned(store, p.data) : p.data;
  return store.create(act.client, "finishing-act", act);
}

/** A piece's acts, in key order. */
export async function marketingActsOf(store: MarketingStoreOps,
  client: string, piece: string) {
  const l = await store.list(client, "finishing-act",
    (r) => r.piece === piece);
  return l.ok ? l.records.map((x) => x.record) : [];
}

/** An export says which version of its slot's design or video it shows. */
async function versioned<A extends { client: string; piece: string;
  docVersion?: number | undefined }>(store: MarketingStoreOps, a: A) {
  const l = await store.list(a.client, "document", (d) =>
    /^(design|video)-deliverable$/.test(d.envelope.artifact)
    && d.key !== undefined
    && marketingPieceIdOf(a.client, d.key, "slot") === a.piece);
  const newest = l.ok ? Math.max(0, ...l.records.map((r) =>
    r.record.envelope.version)) : 0;
  return a.docVersion === undefined && newest
    ? { ...a, docVersion: newest } : a;
}
