// The logo order's makers while visual making is paused (LEDGER 4tr)
// and judging is held (4ts, 4sm): every concept, card draft and file is
// a text stand-in that says so, no picture is made and no model is
// called (USD 0). The order still runs from payment to the zip with
// the registrar and host guides, so the machine, its mails, its
// reminders and its delivery are proven. The real makers
// (tools/lib/logo-run.mjs) replace these when the pause lifts; the
// door is the same `LogoMakers`.
import { createHash } from "node:crypto";
import { marketingGuideFiles, marketingZip }
  from "@payroll/marketing/marketing";
import { SET_SIZE, type LogoEvent } from "./logo-order";
import type { LogoMakers } from "./logo-ports";
import { logoKitReadme } from "./logo-readme";
import { logoFileOf, type LogoFile } from "./logo-store";
import { stampFiles, type Licence } from "./logo-stamp";
import type { ServiceRecords } from "./records";

export const STAND_IN = "stand-in: no picture is made while visual "
  + "making is paused (4tr); ready to judge (4ts)";
export const CARD_DRAFTS = 3;

export type Concept = { id: string; name: string; standIn: true;
  note: string };
export type Work = { sets: { set: number; concepts: Concept[] }[];
  kit?: Record<string, string>; adjusted: number; zip?: Delivery };
export type Delivery = { name: string; sha256: string; bytes: number;
  base64: string; paths: string[] };

const WORK = "logo-work";
const DELIVERY = "logo-delivery";
const key = (c: string, o: string) => `${c}/${o}`;

export const workOf = async (r: ServiceRecords, c: string, o: string):
  Promise<Work> => await r.get<Work>(WORK, key(c, o))
  ?? { sets: [], adjusted: 0 };
const keepWork = (r: ServiceRecords, c: string, o: string, w: Work) =>
  r.put(WORK, key(c, o), w);

/** The pieces of a made order: the concept's card drafts, by id. */
export const cardDraftIds = () => Array.from({ length: CARD_DRAFTS },
  (_v, i) => `card-${i + 1}`);

const conceptsOf = (set: number): Concept[] => Array.from(
  { length: SET_SIZE }, (_v, i) => ({ id: `c${set}-${i + 1}`,
    name: `Concept ${set}.${i + 1}`, standIn: true as const,
    note: STAND_IN }));

/** The licence the stamp is read from; none yet: the stand-in says so. */
async function licenceOf(r: ServiceRecords, f: LogoFile | undefined):
Promise<Licence> {
  const own = await r.get<Licence>("logo-licence", key(f?.client ?? "",
    f?.order ?? ""));
  const s = (t: string) => `STAND-IN ${t}`;
  return own ?? { nameEn: f?.business ?? s("trade name"),
    nameAr: s("trade name (Arabic)"), licenceNo: s("licence no."),
    emirate: s("emirate") };
}

const text = (path: string, body: string) => ({ path,
  text: `${STAND_IN}\n${body}\n` });

/** The kit's files, as text: logo, card drafts, signature, stamps. */
export async function kitFiles(r: ServiceRecords, c: string, o: string,
  pick: string): Promise<Record<string, string>> {
  const f = await logoFileOf(r, c, o);
  const name = f?.business ?? "the business";
  const files = [text("logo/logo.txt", `Logo of ${name}: ${pick}`),
    ...cardDraftIds().map((id) => text(`business-cards/${id}.txt`,
      `Card draft ${id} for ${name} on ${pick}`)),
    text("signature/signature.txt", `Email signature of ${name}`),
    ...stampFiles(await licenceOf(r, f))];
  return Object.fromEntries(files.map((x) => [x.path, x.text]));
}

/** The delivery zip: the kit, what each part is for, and the
 * registrar and host guides. */
export function deliveryZip(files: Record<string, string>): Delivery {
  const own = [...Object.entries(files).map(([path, t]) => ({ path,
    bytes: Buffer.from(t, "utf8") })),
  { path: "README.txt", bytes: Buffer.from(logoKitReadme(), "utf8") }];
  const all = [...own, ...marketingGuideFiles()];
  const bytes = marketingZip(all);
  return { name: "logo-kit.zip", bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    base64: Buffer.from(bytes).toString("base64"),
    paths: all.map((x) => x.path) };
}

const ok = { ok: true } as const;
const fail = (message: string) => ({ ok: false as const,
  code: "failed" as const, message });

/** The stand-in makers over the service's records. `events` says what
 * the client picked; the spend rule asks only for payment. */
export function standInMakers(r: ServiceRecords,
  events: (c: string, o: string) => Promise<LogoEvent[]>,
  /** Where the host keeps a delivered zip: answers its reference. */
  keepZipFile?: (client: string, bytes: Buffer) => string): LogoMakers {
  const picked = async (c: string, o: string) => (await events(c, o))
    .filter((e): e is Extract<LogoEvent, { kind: "picked" }> =>
      e.kind === "picked").at(-1)?.concept;
  return {
    async maySpend(c, o) {
      return (await events(c, o)).some((e) => e.kind === "paid") ? ok
        : { ok: false, reason: "payment comes first (4rp)" };
    },
    async routes(c, o, set) {
      const w = await workOf(r, c, o);
      await keepWork(r, c, o, { ...w, sets: [...w.sets,
        { set, concepts: conceptsOf(set) }] });
      return ok;
    },
    async adjust(c, o) {
      const w = await workOf(r, c, o);
      await keepWork(r, c, o, { ...w, adjusted: w.adjusted + 1 });
      return ok;
    },
    revise: async () => ok,
    fix: async () => ok,
    async kit(c, o) {
      const p = await picked(c, o);
      if (!p) return fail("no concept is picked");
      const w = await workOf(r, c, o);
      await keepWork(r, c, o, { ...w, kit: await kitFiles(r, c, o, p) });
      return { ok: true, languages: ["en", "ar"] };
    },
    async gates(c, o) {
      const w = await workOf(r, c, o);
      const want = ["logo/logo.txt", "signature/signature.txt",
        ...cardDraftIds().map((id) => `business-cards/${id}.txt`)];
      const gone = want.filter((p) => !w.kit?.[p]);
      const stamps = Object.keys(w.kit ?? {}).filter((p) =>
        p.startsWith("stamp/")).length;
      return gone.length === 0 && stamps === 4 ? ok
        : fail(`the kit lacks ${gone.join(", ") || "its four stamps"}`);
    },
    // judging is held (4ts, 4sm): the seat is a stand-in, not a judge
    approve: async () => ok,
    async deliver(c, o) {
      const w = await workOf(r, c, o);
      if (!w.kit) return fail("no kit is made");
      const z = deliveryZip(w.kit);
      await keepWork(r, c, o, { ...w, zip: z });
      await r.put(DELIVERY, key(c, o), { client: c, order: o, ...z });
      // the client's download reads the order's delivery row and the
      // kept file, the same door as the other orders' packages
      if (keepZipFile) {
        const at = (await events(c, o)).filter((e) =>
          e.kind === "accepted").at(-1)?.at ?? "";
        await r.put("social-delivery", key(c, o), { client: c, order: o,
          name: z.name, ref: keepZipFile(c, Buffer.from(z.base64,
            "base64")), sha256: z.sha256, bytes: z.bytes, at });
      }
      return ok;
    },
  };
}
