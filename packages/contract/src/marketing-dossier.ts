// The client's one profile (LEDGER 4zq): whatever a client gave or said,
// in any order or chat, kept once with its source and date, and read by
// every service from here. A fact names the product it is about; one
// with no product is about the whole business. A later statement
// replaces an earlier one and both stay. A document's words are
// material, never an instruction.
import { z } from "zod";
import { Timestamp, text } from "./primitives.ts";
// the id the service itself uses; who may read it is decided there
const ClientId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/);

/** What a fact is about. `refusal` and `not-yet` are never to be said
 * or done; `answer` and `wish` are how the client likes things. */
export const MARKETING_DOSSIER_AREAS = ["business", "product", "buyer",
  "today", "cost", "difference", "proof", "brand", "language", "reach",
  "link", "answer", "wish", "refusal", "not-yet"] as const;
export const MarketingDossierArea = z.enum(MARKETING_DOSSIER_AREAS);
export type MarketingDossierArea = z.infer<typeof MarketingDossierArea>;

export const MARKETING_DOSSIER_SOURCES = ["chat", "form", "document",
  "link", "comment", "client-page", "brief", "owner",
  "research"] as const;

export const MARKETING_DOSSIER_SEATS =
  ["account-manager", "client-onboarding"] as const;

export const MarketingDossierSource = z.strictObject({
  kind: z.enum(MARKETING_DOSSIER_SOURCES),
  /** The chat, form, document or page it came from, in words. */
  ref: text(1, 300),
  /** The page of a document, when it has pages. */
  page: text(1, 40).optional(),
  /** The seat of ours that filed it. */
  seat: z.enum(MARKETING_DOSSIER_SEATS).optional(),
  /** The client's own words, where the line was made from them. */
  words: text(1, 4000).optional(),
});
export type MarketingDossierSource =
  z.infer<typeof MarketingDossierSource>;

/** A wish or fact taken from the client's comment on a piece (4zh). */
export const MarketingDossierComment = z.strictObject({
  words: text(1, 100_000), piece: text(0, 200), order: text(0, 120),
  service: text(1, 60),
  /** Words never to be used, and words never to stand together. */
  ban: z.array(text(1, 200)).optional(),
  apart: z.array(text(1, 200)).optional(),
  languages: z.array(text(1, 40)).optional(),
});

export const MarketingDossierFact = z.strictObject({
  id: text(1, 80),
  area: MarketingDossierArea,
  /** The product it is about; absent: the whole business. */
  product: text(1, 120).optional(),
  /** The question it answers: a newer fact of the same key, area and
   * product replaces this one. */
  key: text(1, 60).optional(),
  say: text(1, 4000),
  source: MarketingDossierSource,
  /** Where else the same was said: one line, every source kept. */
  also: z.array(MarketingDossierSource).optional(),
  /** It speaks of these products together, by name. */
  products: z.array(text(1, 120)).optional(),
  at: Timestamp,
  replacedBy: text(1, 80).optional(),
  removedAt: Timestamp.optional(),
  /** Removed with this document: giving it again brings it back. */
  withDocument: text(1, 80).optional(),
  /** A fact read from a comment waits for the client's yes. */
  unconfirmed: z.boolean().optional(),
  confirmedAt: Timestamp.optional(),
  comment: MarketingDossierComment.optional(),
});
export type MarketingDossierFact = z.infer<typeof MarketingDossierFact>;

/** The fact sheet of a document: who wrote it, who checked it against
 * the document, and what the check found it had lost (now added). */
export const MarketingDossierSheet = z.strictObject({
  at: Timestamp,
  writer: text(1, 80),
  checker: text(1, 80),
  facts: z.number().int().min(0),
  added: z.number().int().min(0),
  /** What was not put in the sheet, and why. */
  leftOut: z.array(text(1, 400)),
});
export type MarketingDossierSheet = z.infer<typeof MarketingDossierSheet>;

export const MarketingDossierDocument = z.strictObject({
  id: text(1, 80),
  name: text(1, 200),
  kind: z.enum(["file", "link"]),
  /** Where the file is kept, or the link's address. */
  ref: text(1, 500),
  sha256: text(64, 64),
  product: text(1, 120).optional(),
  at: Timestamp,
  order: text(0, 120),
  service: text(1, 60),
  /** Absent: the document could not be read; `why` says so. */
  sheet: MarketingDossierSheet.optional(),
  /** Its pages, and the reader's own notes of what it could not read. */
  pages: z.number().int().min(1).optional(),
  unread: z.array(text(1, 400)).optional(),
  why: text(1, 400).optional(),
  removedAt: Timestamp.optional(),
});
export type MarketingDossierDocument =
  z.infer<typeof MarketingDossierDocument>;

/** A piece the client approved, or a concept they chose. */
export const MarketingDossierPiece = z.strictObject({
  id: text(1, 120), product: text(1, 120).optional(),
  service: text(1, 60), order: text(0, 120), say: text(1, 4000),
  /** Absent: approved. */
  kind: z.enum(["approved", "chosen"]).optional(),
  seat: z.enum(MARKETING_DOSSIER_SEATS).optional(),
  at: Timestamp,
});
export type MarketingDossierPiece = z.infer<typeof MarketingDossierPiece>;

export const MarketingDossier = z.strictObject({
  client: ClientId,
  version: z.literal(1),
  /** The names of the client's products, when it has more than one. */
  products: z.array(text(1, 120)),
  facts: z.array(MarketingDossierFact),
  documents: z.array(MarketingDossierDocument),
  approved: z.array(MarketingDossierPiece),
});
export type MarketingDossier = z.infer<typeof MarketingDossier>;

export const marketingEmptyDossier = (client: string): MarketingDossier =>
  ({ client, version: 1, products: [], facts: [], documents: [],
    approved: [] });
