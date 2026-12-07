// Media attempts: every try to make an asset of a signed generation
// plan, kept with its prompt, seed, model, cost and file. Operator-only.
import { MarketingMediaAttempt } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStore, type MarketingStoreOps,
} from "../ports";

type Attempt = MarketingMediaAttempt;
const keyOf = (a: { piece: string; asset: string; attempt: number }) =>
  `${a.piece}/${a.asset}/${a.attempt}`;

/** Keeps an attempt. A redo also marks the attempt it replaces, in
 * the same transaction; an attempt already replaced is not replaced
 * twice. The input names no `replacedBy` or `looked`. */
export async function marketingRecordAttempt(store: MarketingStore,
  input: unknown) {
  const p = MarketingMediaAttempt.safeParse(input);
  if (!p.success) return marketingRefuse("invalid-record",
    `fails its schema at ${p.error.issues.map((i) => i.path.join("."))}`);
  const a = p.data;
  if (a.replacedBy !== undefined || a.looked !== undefined) {
    return marketingRefuse("invalid-record",
      "a new attempt is not yet replaced or looked at");
  }
  return store.transaction(a.client, async (tx) => {
    if (a.replaces !== undefined) {
      const o = await mark(tx, a);
      if (!o.ok) return o;
    }
    const made = await tx.create(a.client, "media-attempt", a);
    return made.ok ? marketingOk({ attempt: a }) : made;
  });
}

async function mark(tx: MarketingStoreOps, a: Attempt) {
  const old = await tx.get(a.client, "media-attempt",
    keyOf({ ...a, attempt: a.replaces as number }));
  if (!old.ok) return marketingRefuse("not-found",
    "the attempt to replace is not kept");
  if (old.record.replacedBy !== undefined) return marketingRefuse(
    "exists", "that attempt was already replaced");
  const r = await tx.replace(a.client, "media-attempt",
    { ...old.record, replacedBy: a.attempt }, old.version);
  return r.ok ? marketingOk() : r;
}

/** Records what the viewer said of a made attempt; once. */
export async function marketingMarkLooked(store: MarketingStoreOps,
  at: { client: string; piece: string; asset: string; attempt: number },
  verdict: "usable" | "not-usable") {
  const old = await store.get(at.client, "media-attempt", keyOf(at));
  if (!old.ok) return old;
  if (old.record.state !== "made") return marketingRefuse(
    "invalid-record", "only a made attempt is looked at");
  if (old.record.looked !== undefined) return marketingRefuse(
    "exists", "the viewer has already been heard on this attempt");
  return store.replace(at.client, "media-attempt",
    { ...old.record, looked: verdict }, old.version);
}

/** A piece's attempts, in key order; one asset's if it is named. */
export async function marketingAttemptsOf(store: MarketingStoreOps,
  client: string, piece: string, asset?: string) {
  const l = await store.list(client, "media-attempt", (r) =>
    r.piece === piece && (asset === undefined || r.asset === asset));
  return l.ok ? l.records.map((x) => x.record) : [];
}

/** How many attempts were redoes: shown, never hidden. */
export async function marketingRedoShare(store: MarketingStoreOps,
  client: string) {
  const l = await store.list(client, "media-attempt");
  const all = l.ok ? l.records.map((x) => x.record) : [];
  const redoes = all.filter((a) => a.replaces !== undefined).length;
  const percent = all.length === 0 ? 0
    : Math.round((redoes / all.length) * 1000) / 10;
  return { attempts: all.length, redoes, percent };
}
