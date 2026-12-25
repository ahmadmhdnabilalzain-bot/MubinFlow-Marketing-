// A rig's task finds its inputs on file, as a real one does: the
// documents a sample says it is built from, filed before it is used.
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { submission, storeDoc, type M2aRig } from "./m2a-kit";

type Ref = { artifact: string; version: number };

/** Files what the sample of `artifact` is built from, deepest first. */
export async function fileInputs(r: M2aRig, artifact: string,
  client = r.client, seen = new Set<string>([artifact])) {
  if (!MARKETING_ARTIFACTS.some((a) => a.id === artifact)) return;
  const refs = submission(artifact, 1, "draft", client, true).document
    .envelope.builtFrom as unknown as Ref[];
  for (const ref of refs) await fileRef(r, ref, client, seen);
}

/** Files one referred document, unless that version is on file. */
export async function fileRef(r: M2aRig, ref: Ref, client = r.client,
  seen = new Set<string>()) {
  const of = `${ref.artifact}@${ref.version}`;
  if (seen.has(of)) return;
  seen.add(of);
  const l = await r.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === ref.artifact
    && d.envelope.version === ref.version);
  if (l.ok && l.records.length > 0) return;
  await fileInputs(r, ref.artifact, client, seen);
  await storeDoc(r, ref.artifact, ref.version, "draft", {}, client, true);
}
