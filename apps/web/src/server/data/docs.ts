// The documents of one client, as rows and as pages.
import type { MarketingStoredDocument } from "@payroll/contract";
import { mayRead, type Reader } from "../access";
import type { HostKit } from "../kit";
import { catalogue, no, yes, type Result } from "./common";
import type { DocFull, DocRow } from "./types";

type Doc = MarketingStoredDocument;

function rowOf(d: Doc): DocRow {
  const e = d.envelope as Doc["envelope"] & Record<string, any>;
  const cat = catalogue(e.artifact);
  return { artifact: e.artifact, name: cat.name, version: e.version,
    status: e.status, stage: cat.stage, author: e.author, date: e.date,
    reviews: (e.reviews ?? []).map((r: any) => ({ by: r.by,
      verdict: r.verdict, ...(r.note ? { note: String(r.note) } : {}) })),
    ...(e.signOff ? { signOff: { by: e.signOff.by,
      date: e.signOff.date } } : {}),
    ...(e.clientApproval ? { clientApproval: { by: e.clientApproval.name,
      at: e.clientApproval.date, proof: String(e.clientApproval.proof) } }
      : {}),
    released: e.release !== undefined };
}

/** Every stored version the reader may open, in the order of work:
 * by the day the document was made, then by version. */
export async function documentsOf(k: HostKit, client: string,
  reader: Reader): Promise<Result<Doc[]>> {
  const l = await k.ports.store.list(client, "document");
  if (!l.ok) return no(l.code, l.message);
  const all = l.records.map((r) => r.record)
    .filter((d) => mayRead(reader, d.envelope.artifact));
  all.sort((a, b) => a.envelope.date.localeCompare(b.envelope.date)
    || a.envelope.version - b.envelope.version);
  return yes(all);
}

export const rowsOf = (docs: Doc[]): DocRow[] => docs.map(rowOf);

/** One document with its body and the versions kept. */
export async function documentFull(k: HostKit, client: string,
  reader: Reader, artifact: string, version: number):
  Promise<Result<DocFull>> {
  if (!mayRead(reader, artifact)) {
    return no("not-permitted", "This document is not for this reader.");
  }
  const docs = await documentsOf(k, client, reader);
  if (!docs.ok) return docs;
  const same = docs.value.filter((d) => d.envelope.artifact === artifact);
  const hit = same.find((d) => d.envelope.version === version);
  if (!hit) return no("not-found", "No such document or version.");
  return yes({ ...rowOf(hit), body: hit.body,
    versions: same.map((d) => d.envelope.version) });
}
