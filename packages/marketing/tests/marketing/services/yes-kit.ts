// A document that cites the client brief needs the client's yes of the
// job's order (the Store refuses it otherwise). The order and its yes are
// on file for that one write and then as they were, so what a test asks
// of the order afterwards (unpaid, paid, absent) is unchanged.
import { readFileSync } from "node:fs";
import type { MarketingStoreOps } from "../../../src/marketing";

const YES = "a".repeat(64);
const YES_AT = { at: "2026-12-06T09:00:00Z", by: "Sam", hash: YES };
/** The approval proof that holds that yes. */
export const YES_PROOF = `yes to the brief ${YES}`;
/** The order the kits' jobs are opened under. */
export const KIT_ORDER = "kit-order";
const fixture = JSON.parse(readFileSync(new URL(
  "../../../../contract/tests/fixtures/marketing-product/signup-order.json",
  import.meta.url), "utf8")) as object;

type Cites = { jobNumber?: string; envelope: { builtFrom?: unknown } };
type Brief = { envelope: { version: number; date: string;
  provisional?: unknown; clientApproval?: { proof: string } } };

/** Puts the order's hash in the approval proof of the cited brief on file, and
 * answers how to take it out again. */
async function lendProof(store: MarketingStoreOps, client: string,
  version: number, hash = YES): Promise<() => Promise<unknown>> {
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && d.envelope.version === version);
  const at = l.ok ? l.records : [];
  const undo: (() => Promise<unknown>)[] = [];
  for (const d of at) {
    const was = d.record as unknown as Brief;
    if (was.envelope.clientApproval?.proof.includes(hash)) continue;
    // an approved brief: signed off, and approved by the client
    const { provisional: _p, ...envelope } = was.envelope;
    const date = envelope.date;
    const put = await store.replace(client, "document", { ...was,
      envelope: { ...envelope, status: "signed-off",
        signOff: { by: "account-manager", date },
        clientApproval: { name: "Sam Owner", role: "owner", date,
          proof: `yes to the brief ${hash}` } } }, d.version);
    if (!put.ok) throw new Error(`proof not lent: ${put.message}`);
    undo.push(() => store.replace(client, "document", was, put.version));
  }
  return async () => { for (const u of undo) await u(); };
}

const citedBrief = (record: Cites) => ((record.envelope.builtFrom ?? []) as
  { artifact: string; version: number }[])
  .find((r) => r.artifact === "client-brief");

/** Runs `write` with the yes on file for the record's job's order. */
export async function underYes<T>(store: MarketingStoreOps, client: string,
  record: Cites, write: () => Promise<T>): Promise<T> {
  const job = record.jobNumber;
  const brief = citedBrief(record);
  if (job === undefined || brief === undefined) return write();
  const got = await store.get(client, "job", job);
  const id = got.ok ? got.record.order : undefined;
  if (id === undefined) return write();
  const order = await store.get(client, "signup-order", id as never);
  const held = order.ok ? order.record.briefYes : undefined;
  const put = held ? undefined : await lendYes(store, client, id,
    order.ok ? order : undefined);
  const unproof = await lendProof(store, client, brief.version,
    held?.hash);
  try {
    return await write();
  } finally {
    await unproof();
    await put?.();
  }
}

/** Puts the order, with its yes, on file; answers how to undo it. */
async function lendYes(store: MarketingStoreOps, client: string,
  id: string, order?: { record: object; version: number }) {
  const lent = { ...(order?.record ?? { ...fixture, id, client }),
    briefYes: YES_AT };
  const put = order
    ? await store.replace(client, "signup-order", lent, order.version)
    : await store.create(client, "signup-order", lent);
  if (!put.ok) throw new Error(`yes not filed: ${put.message}`);
  return async () => {
    const back = order ? await store.replace(client, "signup-order",
      order.record, put.version) : await store.remove(client,
      "signup-order", id as never, put.version);
    if (!back.ok) throw new Error(`yes not taken back: ${back.message}`);
  };
}

/** For a test that files its own order and then cites the brief: the
 * yes is put on that order and on the brief on file, and stays. */
export async function sayYes(store: MarketingStoreOps, client: string,
  id: string, version: number) {
  const order = await store.get(client, "signup-order", id as never);
  if (!order.ok) throw new Error(order.message);
  const put = await store.replace(client, "signup-order", { ...order.record,
    briefYes: { at: "2026-12-06T09:00:00Z", by: "Sam", hash: YES } },
  order.version);
  if (!put.ok) throw new Error(`yes not filed: ${put.message}`);
  await lendProof(store, client, version);
}

/** For a rig whose agents write the documents themselves: the kit order
 * with its yes, filed for good. */
export async function fileYes(store: MarketingStoreOps, client: string) {
  await fileOrderYes(store, client, KIT_ORDER);
}

/** The same for an order of a given id. */
export async function fileOrderYes(store: MarketingStoreOps, client: string,
  id: string) {
  const put = await store.create(client, "signup-order", { ...fixture,
    id, client, briefYes: YES_AT } as never);
  if (!put.ok) throw new Error(`yes not filed: ${put.message}`);
}
