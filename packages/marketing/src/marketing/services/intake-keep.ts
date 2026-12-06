// Keeping what was read: customer material (the text, as data) and
// the client's intake record, in one transaction under the client's
// lock. The same file for the same client is one material.
import {
  MarketingClientIntake, MarketingCustomerMaterial,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";

type Tx = MarketingStoreOps;
import {
  marketingKeyedId, marketingNow,
} from "./common";
import {
  MARKETING_INTAKE_MESSAGES, type MarketingIntakeRead,
} from "./intake-file";
import type {
  MarketingIntakeFileReason, MarketingIntakeFileResult,
  MarketingIntakePorts,
  MarketingIntakeSettings,
} from "./intake-types";

/** One file kept, and the text kept for it (empty for a logo). */
export type MarketingIntakeKept = MarketingIntakeFileResult & {
  text: string;
};

/** The id of the material for a client's file: the same file, the
 * same id, so a repeat creates nothing. */
export const marketingIntakeMaterialId = (client: string, ref: string) =>
  marketingKeyedId("intake-material", client, ref);

const refused = (
  ref: string, reason: MarketingIntakeFileReason,
): MarketingIntakeKept => ({
  ref, status: "refused", reason, message: MARKETING_INTAKE_MESSAGES[reason],
  leftOut: 0, cut: false, text: "" });


/** Keeps every file that was read, within the limits, in one
 * transaction; answers what became of each, in the order given. */
export async function marketingIntakeKeep(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  reads: MarketingIntakeRead[],
) {
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock" as const, now.message);
  const out: MarketingIntakeKept[] = [];
  const done = await ports.store.transaction(client, async (tx) => {
    const held = await tx.get(client, "intake", client);
    const base = held.ok ? held.record : MarketingClientIntake.parse({
      client, files: [], socialLinks: [], notesData: "",
      submittedAt: now.instant });
    const files = [...base.files];
    const before = files.length;
    for (const r of reads) {
      out.push(await keepOne(tx, s, client, r, files, now.instant));
    }
    if (held.ok && files.length === before) return marketingOk({});
    const next = { ...base, files, submittedAt: now.instant };
    const w = held.ok
      ? await tx.replace(client, "intake", next, held.version)
      : await tx.create(client, "intake", next);
    return w.ok ? marketingOk({}) : marketingRefuse("store-failed", w.message);
  });
  if (!done.ok) return marketingRefuse("store-failed" as const, done.message);
  return marketingOk({ files: out });
}

async function keepOne(
  tx: Tx, s: MarketingIntakeSettings, client: string,
  r: MarketingIntakeRead, files: { purpose: string; ref: string }[],
  at: string,
): Promise<MarketingIntakeKept> {
  if (!r.ok) return refused(r.ref, r.reason);
  const id = marketingIntakeMaterialId(client, r.ref);
  const have = files.some((f) => f.ref === r.ref);
  if (!have && files.length >= s.maxFiles) return refused(r.ref, "too-many");
  const base = { ref: r.ref, material: r.purpose === "logo" ? undefined : id,
    leftOut: r.leftOut, cut: r.cut, text: r.text };
  if (!have) files.push({ purpose: r.purpose, ref: r.ref });
  if (r.purpose === "logo") {
    return { ...base, status: have ? "already-stored" : "stored",
      message: "Kept." };
  }
  const m = MarketingCustomerMaterial.safeParse({ id, client,
    kind: "customer-content", file: r.ref, textData: r.text,
    givenBy: "client", receivedOn: at.slice(0, 10), usable: false });
  if (!m.success) return refused(r.ref, "empty");
  const w = await tx.create(client, "customer-material", m.data);
  if (!w.ok && w.code !== "exists") return refused(r.ref, "unreadable");
  return { ...base, status: w.ok && !have ? "stored" : "already-stored",
    message: "Kept." };
}

/** Tells a client's user, once, that passages were left out. */
export async function marketingIntakeTellLeftOut(
  ports: MarketingIntakePorts, client: string,
  who: { userId: string; role: string }, kept: MarketingIntakeKept[],
): Promise<void> {
  for (const k of kept) {
    if (k.leftOut === 0 || !k.material) continue;
    if (who.role !== "client-owner" && who.role !== "client-member") {
      continue;
    }
    await ports.notify.put(client, {
      to: { kind: "user", userId: who.userId, role: who.role },
      kind: "failure-notice", refersTo: ["passage-left-out", k.material],
      idempotencyKey: `left-out:${k.material}` });
  }
}
