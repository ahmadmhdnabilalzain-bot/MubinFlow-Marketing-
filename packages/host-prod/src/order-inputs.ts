// What an opened website order keeps of its signed records, so the
// concept sheet is built by code from them (LEDGER 4yg, 4lc): the signed
// intake beside the order file, and the client's confirmed brief (the
// store's signed-off document) on the order's records.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { marketingChatKey } from "@payroll/contract";
import type { ProdHost } from "./build";
import { writeAtomic } from "./runner-orders";

const BRIEF = "client-brief";

/** Writes the signed intake beside the order; returns its file. */
export function keepSignedIntake(dir: string, bytes: Uint8Array): string {
  const file = path.join(dir, "signed-intake.json");
  fs.writeFileSync(file, bytes);
  return file;
}

/** The file these bytes are kept in: the upload's name, or the name
 * with a number where another upload already holds it. */
function placeFor(dir: string, name: string, bytes: Uint8Array): string {
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  for (let n = 1; ; n += 1) {
    const at = path.join(dir, n === 1 ? name : `${stem}-${n}${ext}`);
    if (!fs.existsSync(at) || fs.readFileSync(at).equals(bytes)) return at;
  }
}

/** Which local file holds each upload, by its store reference. */
const PLACES = "upload-places.json";

/** The client's own files (the logo above all) written where the flow
 * looks for them, `uploads/` beside the signed intake, each under its
 * own name only (two of one name are both kept). A file the store cannot
 * give is named, not skipped silently: the build refuses an order whose
 * named logo is missing. */
export async function keepUploads(h: ProdHost, client: string,
  signed: string): Promise<boolean> {
  const { uploads = [] } = JSON.parse(fs.readFileSync(signed, "utf8")) as
    { uploads?: { name: string; ref: string }[] };
  const dir = path.join(path.dirname(signed), "uploads");
  const list = path.join(path.dirname(signed), PLACES);
  const places: Record<string, string> = fs.existsSync(list)
    ? JSON.parse(fs.readFileSync(list, "utf8")) : {};
  let all = true;
  for (const u of uploads) {
    const name = path.basename(u.name);
    if (name.startsWith(".")) continue;
    const got = await h.ports.files.read(client, u.ref);
    if (!got.ok) {
      console.warn(`upload ${name}: ${got.message}`);
      all = false;
      continue;
    }
    fs.mkdirSync(dir, { recursive: true });
    const at = placeFor(dir, name, got.bytes);
    fs.writeFileSync(at, got.bytes);
    places[u.ref] = path.basename(at);
  }
  if (uploads.length) writeAtomic(list, `${JSON.stringify(places)}\n`);
  return all;
}

/** The signed intake of a client's website order: its chat's file
 * reference, when the chat was handed over. */
export async function signedRefOf(h: ProdHost, client: string,
  order: string): Promise<string | undefined> {
  const r = await h.ports.store.get(client, "intake-chat" as never,
    marketingChatKey(client, "website"));
  const st = r.ok ? (r.record as { signedRef?: string; order?: string })
    : undefined;
  return st?.order === order ? st.signedRef : undefined;
}

/** An intake the client signed anew after the order started is taken onto
 * the running order, its files with it. The old one stands until every
 * new file is here. Returns the mark of the intake the order holds. */
export async function takeSignedAnew(h: ProdHost, client: string,
  orderFile: string): Promise<string | undefined> {
  const o = JSON.parse(fs.readFileSync(orderFile, "utf8")) as
    { orderId?: string; intake?: { kind?: string; file?: string } };
  const file = o.intake?.kind === "chat" ? o.intake.file : undefined;
  if (!file || !o.orderId || !fs.existsSync(file)) return undefined;
  const ref = await signedRefOf(h, client, o.orderId);
  const got = ref ? await h.ports.files.read(client, ref) : undefined;
  if (got?.ok && !fs.readFileSync(file).equals(got.bytes)) {
    const next = path.join(path.dirname(file), "signed-intake.new.json");
    fs.writeFileSync(next, got.bytes);
    if (await keepUploads(h, client, next)) fs.renameSync(next, file);
  }
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/** A client's uploads folder is their order's brand folder, empty or
 * not, so the host's shared folder is never searched for their mark. A
 * folder already named stays. */
export function brandOnOrder(orderFile: string): void {
  const dir = path.join(path.dirname(orderFile), "uploads");
  const order = JSON.parse(fs.readFileSync(orderFile, "utf8")) as
    { brandDir?: string };
  if (order.brandDir) return;
  writeAtomic(orderFile, `${JSON.stringify({ ...order,
    brandDir: dir }, null, 2)}\n`);
}

/** The newest version of the job's brief the client approved. */
async function approvedBrief(h: ProdHost, client: string, job: string) {
  const l = await h.ports.store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === BRIEF);
  if (!l.ok) throw new Error(`client brief: ${l.message}`);
  return l.records.map((r) => r.record).filter((r) => r.envelope.status
    === "signed-off" && r.envelope.clientApproval !== undefined)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
}

/** Puts the approved brief on the order's records, once. */
export async function briefOnOrder(h: ProdHost, client: string,
  job: string, orderFile: string): Promise<void> {
  type Kept = { records?: { artifact: string }[] };
  const read = () => JSON.parse(fs.readFileSync(orderFile, "utf8")) as Kept;
  const has = (o: Kept) => o.records?.some((r) => r.artifact === BRIEF);
  if (has(read())) return;
  const doc = await approvedBrief(h, client, job);
  // read again: a payment may have been put on the file meanwhile
  const order = read();
  if (!doc || has(order)) return;
  const records = order.records ?? [];
  const file = path.join(path.dirname(orderFile), "docs", `${BRIEF}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
  writeAtomic(orderFile, `${JSON.stringify({ ...order, records:
    [...records, { artifact: BRIEF, files: [file] }] }, null, 2)}\n`);
}

/** The client's trade name as they wrote it at sign-up. With no Arabic
 * name recorded the brand is kept as written (LEDGER 4pu): never
 * translated, never the client's id. */
export async function namesOnOrder(h: ProdHost, client: string,
  orderFile: string): Promise<void> {
  const a = await h.ports.store.get(client, "signup-account", client);
  // read after the wait: a payment may have been put on the file
  const order = JSON.parse(fs.readFileSync(orderFile, "utf8")) as
    { names?: object };
  if (order.names || !a.ok) return;
  const business = a.record.business;
  writeAtomic(orderFile, `${JSON.stringify({ ...order,
    names: { en: business, ar: business } }, null, 2)}\n`);
}
