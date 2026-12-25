// The client data sheet: one source, every kit item rebuilt from it.
// Each fact carries a status (confirm-items.md): only `confirmed`
// facts that the law or the client could dispute reach a file.
import { z } from "zod";

export const STATUS = ["confirmed", "to-confirm", "not-shown"] as const;
export type Status = (typeof STATUS)[number];

const status = z.enum(STATUS);
const text = z.string().trim().min(1);
const words = { en: text.optional(), ar: text.optional() };
const some = (b: { en?: unknown; ar?: unknown }) => !!(b.en ?? b.ar);
const said = { message: "has no words in any language" };
const both = z.object(words).strict().refine(some, said);

const fact = z.object({ value: text, status }).strict();
const bothFact = z.object({ ...words, status }).strict()
  .refine(some, said);

const unit = z.number().min(0).max(1);

const person = z.object({
  name: both, title: both,
  phone: text.optional(), email: z.string().email().optional(),
  /** Optional portrait for the digital card, as a small data URI. */
  photo: z.string().max(80_000).regex(
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/).optional(),
  /** A large 3:4 portrait for the portrait-led page (2x of 390 wide). */
  photoLarge: z.string().max(160_000).regex(
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/).optional(),
  /** Where the face sits in the large portrait, as fractions of its
   * width and height: the page frames the picture on it. */
  photoFace: z.object({ x: unit, y: unit, w: unit, h: unit }).strict()
    .optional(),
  status,
}).strict();

/** A small picture for the card page: cover or work, as a data URI. */
const pic = z.string().max(300_000).regex(
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/);

const credential = z.object({
  kind: z.enum(["certificate", "membership", "award", "client-logo"]),
  name: both, body: text, number: text.optional(), status,
}).strict();

export const SECTORS = ["trade", "contracting", "professional-services",
  "hospitality", "health"] as const;
export type Sector = (typeof SECTORS)[number];

export const sheetSchema = z.object({
  /** The client's answer (LEDGER 5bf): what the kit is made in. */
  languages: z.array(z.enum(["en", "ar"])).min(1).optional(),
  sector: z.enum(SECTORS),
  legalName: both,
  tradeName: both.optional(),
  licence: z.object({ number: fact, authority: bothFact,
    expiry: fact.optional() }).strict().optional(),
  trn: fact.optional(),
  address: bothFact,
  /** A shop or clinic that people visit: only then may a card, a
   * card page or a signature show the street address (card ban 43). */
  store: z.boolean().default(false),
  phones: z.array(text).min(1),
  whatsapp: text.optional(),
  email: z.string().email(),
  web: z.string().url().regex(/^https?:\/\//i).optional(),
  social: z.array(z.object({ network: text, handle: text }).strict())
    .default([]),
  hours: both.optional(),
  bank: z.object({ iban: fact, bank: fact }).strict().optional(),
  about: both,
  services: z.array(both).min(1).max(12),
  people: z.array(person).default([]),
  credentials: z.array(credential).default([]),
  stampWording: both.optional(),
  /** The client's yes to the exact words of the stamp. */
  wordingCleared: z.boolean().default(false),
  /** A health business's own statement about its public wording. */
  publicWordingApproved: z.boolean().default(false),
  logoUrl: z.string().url().optional(),
  /** Card page: a cover picture and up to three pictures of the work. */
  cover: pic.optional(),
  work: z.array(pic).max(3).default([]),
  signed: z.object({ by: text, role: text,
    on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict().optional(),
}).strict();

export type DataSheet = z.infer<typeof sheetSchema>;
export type Person = DataSheet["people"][number];
export type Credential = DataSheet["credentials"][number];
export type Lang = "en" | "ar";
export const LANGS: Lang[] = ["en", "ar"];

/** The languages a sheet asks for, English first; never a default. */
export function langsOf(answer: readonly Lang[] | undefined): Lang[] {
  if (!answer?.length) {
    throw new KitRefused(["data sheet languages: the client has not said "
      + "which languages the kit is in"]);
  }
  return LANGS.filter((l) => answer.includes(l));
}

export function parseSheet(raw: unknown): DataSheet {
  const r = sheetSchema.safeParse(raw);
  if (r.success) return r.data;
  throw new KitRefused(r.error.issues.map(
    (i) => `data sheet ${i.path.join(".") || "(root)"}: ${i.message}`));
}

/** Every reason, named; nothing was made and nothing was spent. */
export class KitRefused extends Error {
  reasons: string[];
  constructor(reasons: string[]) {
    super(`business kit refused: ${reasons.join("; ")}`);
    this.reasons = reasons;
  }
}
