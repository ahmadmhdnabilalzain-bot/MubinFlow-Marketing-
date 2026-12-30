// The client's one approval of their website documents (LEDGER 4te,
// 4yn): the order file of the seat's own client, read and written only
// through the flow's functions (tools/lib/site-client.mjs).
import { websiteHeld } from "./made-work";
import { websiteDocsShut } from "./talk-shut";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { seatFor } from "./data/common";
import { noteComment } from "./social-view";
import { loadServer } from "./load";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { Seat } from "./seat";

export type DocState = "waiting" | "approved" | "change-asked"
  | "preparing";
type Content = { text?: string; pages?: { path: string; heading: string;
  english: string; arabic: string }[] };
export type SiteDoc = {
  /** The version approved before, where a newer one waits. */
  approved?: Content & { version: number };
  /** The signed copy is changed, cut or missing. */
  approvedFault?: true;
  /** A newer version than the one shown is being finished. */
  newer?: true;
  /** A new version is being checked and no signed copy is kept. */
  checking?: true;
  artifact: "website-brief"
  | "arabic-brand-sheet" | "website-copy"; state: DocState;
  token?: string; text?: string;
  pages?: { path: string; heading: string; english: string;
    arabic: string }[] };
export type SiteDocs = { docs: SiteDoc[]; canApprove: boolean;
  /** A talk holds a document that is not yet approved. */
  finishing?: true;
  facts: { step: "documents-ready" | "documents-changed"
    | "documents-approved"; at: string }[] };
type Out = { ok: boolean; code?: string };
type Tools = {
  siteDocsView(file: string): SiteDocs;
  approveSiteDocs(file: string, a: { typed: string; by: string;
    client?: string | null;
    shown: Record<string, string> }): Promise<Out>;
  askDocChange(file: string, artifact: string, a: { note: string;
    by: string; shown: Record<string, string> }): Promise<Out>;
};

const repo = () => process.env["MARKETING_REPO_ROOT"]
  ?? path.resolve(process.cwd(), "../..");
let tools: Promise<Tools> | undefined;
const load = () => (tools ??= import(/* webpackIgnore: true */
  /* turbopackIgnore: true */
  pathToFileURL(path.join(repo(), "tools/lib/site-client.mjs")).href)
  .then((m) => m as unknown as Tools));

/** The client's own order file, and no other. */
function fileOf(client: string): string | null {
  const dir = process.env["MARKETING_ORDERS_DIR"];
  if (!dir) return null;
  const f = path.resolve(dir, client, "order.json");
  return fs.existsSync(f) ? f : null;
}

/** A signed copy that cannot be read is ours to put right: one row for
 * each document, and nothing else is lost to it. */
export async function fileFaults(client: string, docs: SiteDoc[],
  records?: ServiceRecords) {
  for (const d of docs) {
    if (!d.approvedFault) continue;
    const row = await loadServer<typeof import("./team-row-node")>(
      "team-row-node.ts");
    await row.fileRow(`${client}/approved-copy/${d.artifact}`, { client,
      order: "-", kind: "approved-copy", at: new Date().toISOString(),
      reasons: [`the signed copy of ${d.artifact} is changed, cut or `
        + "missing"] }, records);
  }
}

/** What stays readable: a held document gives way to the version the
 * client approved; one never approved waits. */
export const heldDocs = (docs: SiteDoc[], shut: ReadonlySet<string>):
  SiteDoc[] => docs.flatMap((d): SiteDoc[] => {
  if (!shut.has(d.artifact)) return [d];
  // no copy of what they signed: nothing is shown as approved
  if (!d.approved) {
    return [{ artifact: d.artifact, state: "preparing", checking: true }];
  }
  const { version: _v, ...content } = d.approved;
  return [{ artifact: d.artifact, state: "approved", newer: true,
    ...content }];
});

/** The three documents, or null when the order has none to speak of. */
export async function siteDocsOf(seat: Seat, client: string):
Promise<SiteDocs | null> {
  const file = fileOf(client);
  if (!file) return null;
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok || await websiteHeld(k.value.ports.store, client)) return null;
  const flow = await load();
  let v: SiteDocs;
  // the client's home reads this too: a broken or half-written file is
  // logged and shows no documents, never a failed page
  try { v = flow.siteDocsView(file); } catch (e) {
    console.error(`documents unreadable for ${client}`, e);
    return null;
  }
  await fileFaults(client, v.docs);
  // what the client approved stays; a document still to be seen waits
  const open = v.docs.filter((d) => d.state !== "approved");
  const shut = await websiteDocsShut(k.value.ports.store, client,
    open.map((d) => d.artifact));
  if (shut.size > 0) {
    return { ...v, canApprove: false, finishing: true,
      docs: heldDocs(v.docs, shut) };
  }
  const some = v.facts.length > 0
    || v.docs.some((d) => d.state === "waiting");
  return some ? v : null;
}

/** Only the account owner writes. */
async function owned(seat: Seat, client: string) {
  const k = await seatFor(seat, client, ["client-owner"]);
  if (!k.ok || await websiteHeld(k.value.ports.store, client)) return null;
  // a new yes or a change waits while any of the documents is held
  const v = await siteDocsOf(seat, client);
  return v?.finishing ? null : fileOf(client);
}

export const mayApprove = async (seat: Seat, client: string) =>
  (await seatFor(seat, client, ["client-owner"])).ok;

export async function approveDocs(seat: Seat, client: string,
  typed: string, shown: Record<string, string>): Promise<Out> {
  const file = await owned(seat, client);
  if (!file) return { ok: false, code: "not-ready" };
  if (!typed.trim()) return { ok: false, code: "wrong-word" };
  return (await load()).approveSiteDocs(file,
    { typed, by: seat.signer.name, client: seat.client, shown });
}

export async function askChange(seat: Seat, client: string,
  artifact: string, note: string, shown: Record<string, string>):
Promise<Out> {
  const file = await owned(seat, client);
  if (!file) return { ok: false, code: "not-ready" };
  if (tooLong(note, "docNote")) return { ok: false, code: "too-long" };
  const card = marketingCardRefusal(note);
  if (card) return { ok: false, code: card.code };
  if (note.trim()) await noteComment(client, { words: note.trim(),
    id: `doc-${artifact}-${Date.now()}`, at: new Date().toISOString(),
    piece: artifact, order: "", service: "website" });
  return (await load()).askDocChange(file, artifact,
    { note, by: seat.signer.name, shown });
}
