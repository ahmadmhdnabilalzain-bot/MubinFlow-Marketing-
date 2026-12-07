// Attached files: read each one, keep its text as customer material,
// tell the client what was refused and what was left out.
import type { MarketingSigner } from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingDoor } from "./common";
import { marketingIntakeRead } from "./intake-file";
import type { MarketingIntakeRead } from "./intake-file";
import { MarketingIntakeAttachIn } from "./intake-input";
import { marketingIntakeParts } from "./intake-parts";
import { marketingIntakeKeep, type MarketingIntakeKept } from "./intake-keep";
import {
  marketingIntakeAuditFiles, marketingIntakeTellLeftOut,
} from "./intake-notice";
import {
  MARKETING_INTAKE_ROLES, type MarketingIntakeAnswer,
  type MarketingIntakePorts, type MarketingIntakePurpose,
  type MarketingIntakeSettings,
} from "./intake-types";

type File = { purpose: MarketingIntakePurpose; ref: string };

/** A read paper, with its whole text kept in parts and screened. */
async function withParts(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  r: MarketingIntakeRead,
): Promise<MarketingIntakeRead> {
  if (!r.ok) return r;
  return { ...r, record: await marketingIntakeParts(ports, s, client, r) };
}

/** Reads each file once; a second ask for a file under another
 * purpose is refused, for it has one. */
async function readAll(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  files: File[],
): Promise<MarketingIntakeRead[]> {
  const first = new Map<string, MarketingIntakePurpose>();
  const reads: MarketingIntakeRead[] = [];
  for (const f of files) {
    const had = first.get(f.ref);
    if (had === f.purpose) continue;
    if (had) {
      reads.push({ ok: false, ref: f.ref, reason: "purpose-conflict",
        leftOut: 0 });
      continue;
    }
    first.set(f.ref, f.purpose);
    reads.push(await withParts(ports, s, client,
      await marketingIntakeRead(ports, s, client, f)));
  }
  return reads;
}

/** Reads and keeps files for a client already known to be allowed. */
export async function marketingIntakeFiles(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  signer: MarketingSigner, files: File[],
): Promise<MarketingIntakeAnswer<{ files: MarketingIntakeKept[] }>> {
  const kept = await marketingIntakeKeep(ports, s, client,
    await readAll(ports, s, client, files));
  if (!kept.ok) return kept;
  await marketingIntakeAuditFiles(ports, client, signer, kept.files);
  await marketingIntakeTellLeftOut(ports, client, signer, kept.files);
  return kept;
}

/** Attaches files at set-up: the client's own people, or the operator. */
export async function marketingIntakeAttach(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, input: unknown,
): Promise<MarketingIntakeAnswer<{
  files: Omit<MarketingIntakeKept, "text" | "whole">[] }>> {
  const d = marketingDoor(MarketingIntakeAttachIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  const r = await marketingIntakeFiles(ports, s, i.client, who.signer,
    i.files);
  if (!r.ok) return r;
  return marketingOk({ files: r.files.map(
    ({ text: _t, whole: _w, ...rest }) => rest) });
}
