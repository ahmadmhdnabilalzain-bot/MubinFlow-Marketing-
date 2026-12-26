// The door decides once for each picture of an intake as it is filed,
// and writes the answer on the picture's entry. Held pictures make one
// row for the account manager that names them and the way out.
import type {
  MarketingIntakeChatState, MarketingIntakeUpload, MarketingSignedIntake,
} from "@payroll/contract";
import { marketingConsentMay } from "./consent-door";
import { marketingLookGate } from "./consent-look";
import { marketingPrint } from "./consent-record";
import type { MarketingIntakeLooker } from "./intake-chat-types";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingPorts } from "../ports";

export type MarketingMarkDeps = {
  ports: Pick<MarketingPorts, "store" | "files">;
  looker?: MarketingIntakeLooker | undefined;
  /** Reads an upload's bytes; the files store when not given. */
  bytes?: ((client: string, ref: string) =>
    Promise<Uint8Array | undefined>) | undefined;
};
type Uploads = Pick<MarketingSignedIntake,
  "client" | "uploads" | "materials">;

const PICTURE = /\.(png|jpe?g|webp)$/i;
const WAY_OUT = "file the intake again on the server";

/** The row's words: the names, or, past what a row holds, their number
 * and where they are written. Nothing is cut. */
function figuresOf(held: string[]) {
  const named = `not used: ${held.join(", ")}. Way out: ${WAY_OUT}.`;
  return named.length <= 400 ? named : `not used: ${held.length} pictures, `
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
    name: u.name, at, seen: u.look, looker: d.looker });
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
  before: readonly MarketingIntakeUpload[]) {
  const old = before.find((x) => x.ref === u.ref);
  return old !== undefined && (!old.use || old.use.allowed
    || old.use.was === true);
}

/** The uploads of the signed intake this one replaces, when the chat
 * was reopened; none for a first filing. */
export async function marketingFiledBefore(d: MarketingMarkDeps,
  st: Pick<MarketingIntakeChatState, "client" | "reopenings">):
  Promise<readonly MarketingIntakeUpload[]> {
  const ref = st.reopenings?.at(-1)?.supersededRef;
  if (!ref) return [];
  const bytes = await read(d, st.client, ref);
  // unreadable: every picture of it counts as one made work may hold
  if (!bytes) throw new Error("the intake filed before cannot be read");
  return (JSON.parse(new TextDecoder().decode(bytes)) as
    MarketingSignedIntake).uploads;
}

/** The uploads with the door's mark on every picture; a mark from an
 * earlier filing is made afresh. `before` are the uploads as last
 * filed. */
export async function marketingMarkUploads(d: MarketingMarkDeps,
  s: Uploads, at: string, before: readonly MarketingIntakeUpload[] = []):
  Promise<MarketingIntakeUpload[]> {
  const out: MarketingIntakeUpload[] = [];
  for (const u of s.uploads) {
    const { use: _old, ...rest } = u;
    if (!PICTURE.test(u.name)) { out.push(rest); continue; }
    const use = await markOf(d, s, u, at);
    out.push({ ...rest, use: !use.allowed && mayBeMade(u, before)
      ? { ...use, was: true } : use });
  }
  const held = out.filter((u) => u.use && !u.use.allowed)
    .map((u) => u.name);
  if (held.length) {
    const subject = `pictures ${marketingPrint(Buffer.from(
      held.join("\n")))}`;
    await marketingHeldAlarm(d.ports.store, s.client, subject, subject,
      figuresOf(held), at);
  }
  return out;
}
