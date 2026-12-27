// The door decides once for each picture of an intake as it is filed,
// and writes the answer on the picture's entry. Held pictures make one
// row for the account manager that names them and the way out.
import {
  marketingClientRow, MARKETING_ROW_ROOM,
} from "./consent-row";
import type {
  MarketingIntakeUpload, MarketingSignedIntake,
} from "@payroll/contract";
import { marketingConsentMay } from "./consent-door";
import { marketingLookGate } from "./consent-look";
import { marketingOrderPicturesRows } from "./consent-order";
import { marketingAskEarlier } from "./consent-earlier";
import type { MarketingSecondSeat } from "./consent-second";
import { marketingPrint } from "./consent-record";
import type { MarketingIntakeLooker } from "./intake-chat-types";
import type { MarketingPorts } from "../ports";

export type MarketingMarkDeps = {
  ports: Pick<MarketingPorts, "store" | "files">;
  looker?: MarketingIntakeLooker | undefined;
  /** Reads what nothing has read, before marking. */
  second?: MarketingSecondSeat | undefined;
  /** Reads an upload's bytes; the files store when not given. */
  bytes?: ((client: string, ref: string) =>
    Promise<Uint8Array | undefined>) | undefined;
};
type Uploads = Pick<MarketingSignedIntake,
  "client" | "order" | "service" | "uploads" | "materials">;

const PICTURE = /\.(png|jpe?g|webp)$/i;
const WAY_OUT = "file the intake again on the server";

/** The row's words: the names, or, past what a row holds, their number
 * and where they are written. Nothing is cut. */
function figuresOf(held: string[]) {
  const named = `not used: ${held.join(", ")}. Way out: ${WAY_OUT}.`;
  return named.length <= MARKETING_ROW_ROOM ? named
    : `not used: ${held.length} pictures, `
    + `each marked in the signed intake with why. Way out: ${WAY_OUT}.`;
}

async function read(d: MarketingMarkDeps, client: string, ref: string) {
  if (d.bytes) return d.bytes(client, ref);
  const r = await d.ports.files.read(client, ref);
  return r.ok ? r.bytes : undefined;
}

/** Why the look at upload time already rules it out. */
const unfit = (u: MarketingIntakeUpload) => [
  ...(u.look?.own === false ? ["not the client's own"] : []),
  ...(u.look?.sharp === false ? ["not sharp or large enough"] : [])]
  .join(", ");

async function markOf(d: MarketingMarkDeps, s: Uploads,
  u: MarketingIntakeUpload, at: string) {
  const bytes = await read(d, s.client, u.ref);
  if (!bytes) return { allowed: false, print: "", why: "unreadable" };
  const look = await marketingLookGate(d.ports.store, { client: s.client,
    bytes, extension: u.name.split(".").pop()!.toLowerCase(),
    name: u.name, at, since: u.at, seen: u.look, looker: d.looker });
  if (!look.ok) {
    return { allowed: false, print: look.print, why: look.why };
  }
  if (unfit(u)) {
    return { allowed: false, print: look.print, why: unfit(u) };
  }
  const page = s.materials?.find((m) => m.ref === u.ref)?.address;
  const may = await marketingConsentMay(d.ports.store, s.client,
    page ? { kind: "page", subject: page }
      : { kind: "picture", subject: look.print },
    { needsYes: !!page, standing: "uploaded it for this order",
      since: u.at });
  return may.ok ? { allowed: true, print: look.print,
    ...(may.id ? { consent: may.id } : {}) }
    : { allowed: false, print: look.print, why: may.why };
}

/** Whether a picture held now may already be in made work: it was
 * filed before, and then it was usable, or nothing had marked it. */
function mayBeMade(u: MarketingIntakeUpload,
  before: readonly Pick<MarketingIntakeUpload, "ref" | "use">[]) {
  const old = before.find((x) => x.ref === u.ref);
  return old !== undefined && (!old.use || old.use.allowed
    || old.use.was === true);
}

const pageOf = (s: Uploads, ref: string) =>
  s.materials?.find((m) => m.ref === ref)?.address;

/** What was filed before: the marks on record, else the uploads given
 * as filed before there were marks. */
async function filedBefore(d: MarketingMarkDeps, s: Uploads,
  given: readonly MarketingIntakeUpload[]) {
  const had = await d.ports.store.get(s.client, "picture-marks",
    `${s.order}/${s.service}`);
  if (!had.ok) return { before: given, version: undefined };
  return { version: had.version, before: had.record.uploads.map((u) => ({
    ref: u.ref, use: { allowed: u.allowed, print: u.print,
      ...(u.was ? { was: true } : {}) } })) };
}

async function keepMarks(d: MarketingMarkDeps, s: Uploads,
  uploads: readonly MarketingIntakeUpload[], at: string,
  version: number | undefined) {
  const record = { client: s.client, order: s.order, service: s.service,
    at, uploads: uploads.flatMap((u) => u.use ? [{ name: u.name,
      // an upload that does not say when counts from this filing
      ref: u.ref, at: u.at ?? at, allowed: u.use.allowed, print: u.use.print,
      ...(u.use.was ? { was: true } : {}),
      ...(pageOf(s, u.ref) ? { page: pageOf(s, u.ref)! } : {}) }] : []) };
  const w = version === undefined
    ? await d.ports.store.create(s.client, "picture-marks", record)
    : await d.ports.store.replace(s.client, "picture-marks", record,
      version);
  if (!w.ok) throw new Error(`picture marks: ${w.message}`);
}

/** The uploads with the door's mark on every picture, kept on record; a
 * mark from an earlier filing is made afresh. `filed` are uploads filed
 * before there were marks. */
export async function marketingMarkUploads(d: MarketingMarkDeps,
  s: Uploads, at: string, filed: readonly MarketingIntakeUpload[] = []):
  Promise<MarketingIntakeUpload[]> {
  if (d.second) {
    await marketingAskEarlier({ ...d.ports, second: d.second }, s.client,
      at);
  }
  const had = await filedBefore(d, s, filed);
  const out: MarketingIntakeUpload[] = [];
  for (const u of s.uploads) {
    const { use: _old, ...rest } = u;
    if (!PICTURE.test(u.name)) { out.push(rest); continue; }
    const use = await markOf(d, s, u, at);
    out.push({ ...rest, use: !use.allowed && mayBeMade(u, had.before)
      ? { ...use, was: true } : use });
  }
  await keepMarks(d, s, out, at, had.version);
  await marketingOrderPicturesRows(d.ports.store, s.client);
  const held = out.filter((u) => u.use && !u.use.allowed)
    .map((u) => u.name);
  if (held.length) {
    const subject = `pictures ${marketingPrint(Buffer.from(
      held.join("\n")))}`;
    await marketingClientRow(d.ports.store,
      s.client, subject, figuresOf(held), at);
  }
  return out;
}
