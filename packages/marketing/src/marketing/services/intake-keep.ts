// Keeping what was read: customer material (the text, as data) and
// the client's intake record, in one transaction under the client's
// lock. The same file for the same client is one material, and a file
// has one purpose.
import {
  MarketingClientIntake, MarketingCustomerMaterial,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId, marketingNow } from "./common";
import {
  MARKETING_INTAKE_MESSAGES, type MarketingIntakeRead,
} from "./intake-file";
import type {
  MarketingIntakeFileReason, MarketingIntakeFileResult,
  MarketingIntakePorts, MarketingIntakeSettings,
} from "./intake-types";

type Tx = MarketingStoreOps;

/** One file kept: the text kept for it (empty for a logo) and the
 * whole text a verdict may rest on (null when there is none). */
export type MarketingIntakeKept = MarketingIntakeFileResult & {
  text: string; whole: string | null;
};

/** The id of the material for a client's file: the same file, the
 * same id, so a repeat creates nothing. */
export const marketingIntakeMaterialId = (client: string, ref: string) =>
  marketingKeyedId("intake-material", client, ref);

const refused = (
  ref: string, reason: MarketingIntakeFileReason, leftOut = 0,
): MarketingIntakeKept => ({
  ref, status: "refused", reason, message: MARKETING_INTAKE_MESSAGES[reason],
  leftOut, cut: false, text: "", whole: null });

/** What the client is told of a file that was kept, truthfully. */
function said(already: boolean, leftOut: number, cut: boolean): string {
  const base = already ? "Already kept" : "Kept";
  const bits = [
    ...(leftOut > 0 ? [`${leftOut} card number${leftOut > 1 ? "s were"
      : " was"} left out`] : []),
    ...(cut ? ["the text was cut to the length we keep"] : []),
  ];
  return bits.length === 0 ? `${base}.` : `${base}; ${bits.join("; ")}.`;
}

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
    const kept = JSON.stringify(base.reads ?? []);
    const recs = [...(base.reads ?? [])];
    for (const r of reads) {
      const k = await keepOne(tx, s, client, r, files, now.instant);
      out.push(k);
      if (r.ok && r.record && k.status !== "refused") {
        const at = recs.findIndex((x) => x.ref === r.ref);
        if (at < 0) recs.push(r.record); else recs[at] = r.record;
      }
    }
    const same = JSON.stringify(recs) === kept;
    if (held.ok && files.length === before && same) return marketingOk({});
    const next = { ...base, files, submittedAt: now.instant,
      ...(recs.length > 0 ? { reads: recs } : {}) };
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
  if (!r.ok) return refused(r.ref, r.reason, r.leftOut);
  const id = marketingIntakeMaterialId(client, r.ref);
  const held = files.find((f) => f.ref === r.ref);
  if (held && held.purpose !== r.purpose) {
    return refused(r.ref, "purpose-conflict");
  }
  if (!held && files.length >= s.maxFiles) return refused(r.ref, "too-many");
  // With the whole text kept in parts, only a cut of that is a cut.
  const cut = r.record ? r.fullCut : r.cut;
  const message = said(held !== undefined, r.leftOut, cut);
  const base = { ref: r.ref, material: r.purpose === "logo" ? undefined : id,
    leftOut: r.leftOut, cut, text: r.text, whole: r.whole, message };
  if (!held) files.push({ purpose: r.purpose, ref: r.ref });
  if (r.purpose === "logo") {
    return { ...base, status: held ? "already-stored" : "stored" };
  }
  // A file of purpose "other" has no document purpose in the contract
  // and is kept as customer content.
  const doc = r.purpose === "other" ? {} : { purpose: r.purpose };
  const m = MarketingCustomerMaterial.safeParse({ id, client,
    kind: r.purpose === "other" ? "customer-content" : "client-document",
    ...doc, file: r.ref, textData: r.text,
    givenBy: "client", receivedOn: at.slice(0, 10), usable: false });
  if (!m.success) return refused(r.ref, "empty");
  const w = await tx.create(client, "customer-material", m.data);
  if (!w.ok && w.code !== "exists") return refused(r.ref, "unreadable");
  return { ...base, status: w.ok && !held ? "stored" : "already-stored" };
}
