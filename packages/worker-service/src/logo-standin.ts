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
import { namingBriefOf, runNaming, standInNaming, POSITIONING_PATH,
  type NamingAgent } from "./logo-naming";
import { logoFileOf, type LogoFile } from "./logo-store";
import { stampFiles, type Licence } from "./logo-stamp";
import type { ServiceRecords } from "./records";

export const STAND_IN = "stand-in: no picture is made while visual "
  + "making is paused (4tr); ready to judge (4ts)";
export const CARD_DRAFTS = 3;

export type Concept = { id: string; name: string; standIn: true;
  note: string };
export type Work = { sets: { set: number; concepts: Concept[] }[];
  kit?: Record<string, string>; adjusted: number; zip?: Delivery;
  /** The naming step's pages, kept for the kit's strategy/ folder. */
  naming?: Record<string, string>;
  /** The real kit's files (base64), when the real maker is on. */
  kitBin?: Record<string, string> };
/** The real kit maker, joined only when visual making is open (4tr):
 * the picked concept's identity and the builder that makes the full
 * kit from it (the brand kit's `buildKitFull`: files, mock-ups,
 * signage, packaging and the rest). Without it the stand-in stays. */
export type RealKit = {
  identityOf(c: string, o: string, pick: string): Promise<unknown>;
  build(identity: unknown): Promise<{ files: { path: string;
    bytes: Uint8Array }[] }>;
};
/** The folders the real kit must hold before its gates pass. */
export const REAL_KIT_FOLDERS = ["logo/mockups/", "logo/signage/",
  "logo/packaging/"];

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
export function deliveryZip(files: Record<string, string>,
  bin: Record<string, string> = {}): Delivery {
  const own = [...Object.entries(files).map(([path, t]) => ({ path,
    bytes: Buffer.from(t, "utf8") })),
  ...Object.entries(bin).map(([path, b]) => ({ path,
    bytes: Buffer.from(b, "base64") })),
  { path: "README.txt", bytes: Buffer.from(logoKitReadme(
    Object.keys(files).some((p) => p.startsWith("strategy/"))), "utf8") }];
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
  keepZipFile?: (client: string, bytes: Buffer) => string,
  /** The naming agent; the labelled stand-in until a host gives one. */
  naming: NamingAgent = standInNaming,
  /** The real kit maker; the stand-in kit until a host gives one. */
  real?: RealKit): LogoMakers {
  const picked = async (c: string, o: string) => (await events(c, o))
    .filter((e): e is Extract<LogoEvent, { kind: "picked" }> =>
      e.kind === "picked").at(-1)?.concept;
  return {
    async maySpend(c, o) {
      return (await events(c, o)).some((e) => e.kind === "paid") ? ok
        : { ok: false, reason: "payment comes first (4rp)" };
    },
    async naming(c, o) {
      // no brief line, no step: the order never asks for it either
      const b = namingBriefOf(await logoFileOf(r, c, o));
      if (!b) return ok;
      const out = await runNaming(naming, b);
      if (!out.ok) return fail(out.message);
      const w = await workOf(r, c, o);
      const mark = naming === standInNaming ? `${STAND_IN}\n` : "";
      await keepWork(r, c, o, { ...w, naming: Object.fromEntries(
        Object.entries(out.files).map(([p, t]) => [p, mark + t])) });
      return ok;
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
      const { kitBin: _was, ...rest } = w;
      const text = await kitFiles(r, c, o, p);
      let bin: Record<string, string> | undefined;
      if (real) {
        const id = await real.identityOf(c, o, p);
        if (!id) return fail("the picked concept has no identity to "
          + "build the kit from");
        try {
          const k = await real.build(id);
          bin = Object.fromEntries(k.files.map((f) => [`logo/${f.path}`,
            Buffer.from(f.bytes).toString("base64")]));
        } catch (e) { return fail(`the kit was refused: ${
          (e as Error).message.slice(0, 600)}`); }
        delete text["logo/logo.txt"];
      }
      // the naming pages, when the brief asked for them, ride in strategy/
      await keepWork(r, c, o, { ...rest, kit: { ...text, ...w.naming },
        ...(bin ? { kitBin: bin } : {}) });
      return { ok: true, languages: ["en", "ar"] };
    },
    async gates(c, o) {
      const w = await workOf(r, c, o);
      const want = [...(w.kitBin ? [] : ["logo/logo.txt"]),
        "signature/signature.txt",
        ...cardDraftIds().map((id) => `business-cards/${id}.txt`)];
      if (w.naming) want.push(POSITIONING_PATH);
      const gone = [...want.filter((p) => !w.kit?.[p]),
        ...(w.kitBin ? REAL_KIT_FOLDERS.filter((d) => !Object.keys(
          w.kitBin!).some((p) => p.startsWith(d))) : [])];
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
      const z = deliveryZip(w.kit, w.kitBin);
      await keepWork(r, c, o, { ...w, zip: z });
      // the client's download reads this row of the logo-delivery area
      // (the zip kept as a file when the host keeps files, 4tr)
      const at = (await events(c, o)).filter((e) =>
        e.kind === "accepted").at(-1)?.at ?? "";
      await r.put(DELIVERY, key(c, o), { client: c, order: o, ...z,
        ...(keepZipFile ? { ref: keepZipFile(c, Buffer.from(z.base64,
          "base64")), at } : {}) });
      return ok;
    },
  };
}
