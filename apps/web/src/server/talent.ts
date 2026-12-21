// Keeps a talent sign-up (LEDGER 4wc): the IBAN sealed with the
// Secrets port, the permit and samples in the file store, and the
// record in the Store, all under the agency's own client, so no
// client ever reads them. Nothing here logs the IBAN.
import { randomUUID } from "node:crypto";
import { MarketingTalent } from "@payroll/contract";
import { ibanLast4, sniff, type Draft, type FileIn, type Kind }
  from "../lib/talent";
import { kit } from "./host";

const operatorClient = () => process.env["MARKETING_OPERATOR_CLIENT"]
  ?? "operator-own";

export type Saved = { ok: true; id: string } | { ok: false };

async function keep(client: string, f: FileIn,
  purpose: "licence" | "media"): Promise<string | null> {
  const k = await kit();
  const r = await k.ports.files.put(client, { purpose, bytes: f.bytes,
    extension: sniff(f.bytes) ?? "bin" });
  return r.ok ? r.ref : null;
}

export async function saveTalent(kind: Kind, email: string, d: Draft):
Promise<Saved> {
  const k = await kit();
  const client = operatorClient();
  const sealed = await k.ports.secrets.seal(client,
    { purpose: "talent-iban", value: d.iban });
  if (!sealed.ok) return { ok: false };
  const permit = d.permit ? await keep(client, d.permit, "licence") : null;
  const samples = [];
  for (const s of d.samples) {
    const ref = await keep(client, s.file, "media");
    if (ref) samples.push({ ref, category: s.category, media: s.media });
  }
  const at = new Date().toISOString();
  const record = { id: randomUUID(), client, role: "talent" as const, kind,
    email, name: d.name, age: d.age, nationality: d.nationality,
    languages: d.languages, availability: d.availability,
    address: d.address, accounts: d.accounts, statedNotChecked: true as const,
    prices: d.prices, ibanRef: sealed.ref, ibanLast4: ibanLast4(d.iban),
    ...(permit ? { permit } : {}), samples, consentAt: at, createdAt: at };
  if (!MarketingTalent.safeParse(record).success) return { ok: false };
  const made = await k.ports.store.create(client, "talent", record);
  return made.ok ? { ok: true, id: record.id } : { ok: false };
}
