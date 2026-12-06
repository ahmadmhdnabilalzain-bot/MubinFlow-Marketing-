// Attached files: read each one, keep its text as customer material,
// tell the client what was refused and what was left out.
import type { MarketingSigner } from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingDoor } from "./common";
import { marketingIntakeRead } from "./intake-file";
import { MarketingIntakeAttachIn } from "./intake-input";
import {
  marketingIntakeKeep, marketingIntakeTellLeftOut,
  type MarketingIntakeKept,
} from "./intake-keep";
import {
  MARKETING_INTAKE_ROLES, type MarketingIntakeAnswer,
  type MarketingIntakePorts, type MarketingIntakePurpose,
  type MarketingIntakeSettings,
} from "./intake-types";

/** Reads and keeps files for a client already known to be allowed. */
export async function marketingIntakeFiles(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  signer: MarketingSigner,
  files: { purpose: MarketingIntakePurpose; ref: string }[],
): Promise<MarketingIntakeAnswer<{ files: MarketingIntakeKept[] }>> {
  const seen = new Set<string>();
  const unique = files.filter((f) => !seen.has(f.ref) && seen.add(f.ref));
  const reads = [];
  for (const f of unique) {
    reads.push(await marketingIntakeRead(ports, s, client, f));
  }
  const kept = await marketingIntakeKeep(ports, s, client, reads);
  if (!kept.ok) return kept;
  await marketingIntakeTellLeftOut(ports, client, signer, kept.files);
  return kept;
}

/** Attaches files at set-up: the client's own people, or the operator. */
export async function marketingIntakeAttach(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, input: unknown,
): Promise<MarketingIntakeAnswer<{
  files: Omit<MarketingIntakeKept, "text">[] }>> {
  const d = marketingDoor(MarketingIntakeAttachIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  const r = await marketingIntakeFiles(ports, s, i.client, who.signer,
    i.files);
  if (!r.ok) return r;
  return marketingOk({ files: r.files.map(({ text: _t, ...rest }) => rest) });
}
