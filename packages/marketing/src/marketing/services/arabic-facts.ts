// What the Arabic check reads: the stored facts of one piece. Nothing
// here decides; a fact that cannot be read is `undefined` and the
// engine holds the piece for it. Words are data and go nowhere else.
import {
  MarketingArabicBrandSheetBody, type MarketingAnalysis,
  type MarketingArabicReview,
} from "@payroll/contract";
import type {
  MarketingArabicConfirmation, MarketingArabicFile,
  MarketingArabicLettering, MarketingPieceTexts,
} from "./arabic-records";
import type { MarketingStoreOps } from "../ports";

/** Every stored fact the check rests on. */
export type MarketingArabicFacts = {
  texts?: MarketingPieceTexts;
  review?: MarketingArabicReview;
  terms?: string[];
  sheetState: "released" | "none" | "unreadable";
  arabicCheckOn: boolean;
  file?: MarketingArabicFile;
  master?: string;
  lettering?: MarketingArabicLettering;
  confirmation?: MarketingArabicConfirmation;
  analysis?: MarketingAnalysis;
};

const latest = <T>(rows: T[], by: (r: T) => string | number): T | undefined =>
  rows.reduce<T | undefined>((m, r) =>
    (m === undefined || by(r) >= by(m) ? r : m), undefined);

async function all<C extends Parameters<MarketingStoreOps["list"]>[1]>(
  s: MarketingStoreOps, client: string, c: C,
  f: (r: any) => boolean) {
  const r = await s.list(client, c, f);
  return r.ok ? r.records.map((x) => x.record) : [];
}

/** The protected terms: every entry of the released sheet, in Arabic
 * and in Latin letters (nothing tells a name from an ordinary entry). */
function termsOf(body: unknown): string[] | null {
  const p = MarketingArabicBrandSheetBody.safeParse(body);
  if (!p.success) return null;
  const out = new Set<string>();
  for (const e of p.data.namesAndTerms) {
    out.add(e.arabicForm); out.add(e.latinForm);
  }
  return [...out];
}

async function sheet(s: MarketingStoreOps, client: string) {
  const docs = await all(s, client, "document", (d) =>
    d.envelope.artifact === "arabic-brand-sheet"
    && d.envelope.status === "released");
  const d = latest(docs, (x) => x.envelope.version);
  if (!d) return { sheetState: "none" as const };
  const terms = termsOf(d.body);
  return terms && terms.length > 0
    ? { sheetState: "released" as const, terms }
    : { sheetState: "unreadable" as const };
}

async function fileFacts(s: MarketingStoreOps, client: string,
  piece: string) {
  const files = await all(s, client, "arabic-file",
    (f) => f.piece === piece);
  const file = latest<MarketingArabicFile>(files, (f) => f.at);
  if (!file) return {};
  const a = await s.get(client, "media-asset", file.asset);
  const master = a.ok && a.record.piece === piece
    ? a.record.master : undefined;
  const l = await s.get(client, "arabic-lettering", file.asset);
  const c = await s.get(client, "arabic-confirmation",
    `${piece}/${file.hash}`);
  const an = master === undefined ? [] : await all(s, client, "analysis",
    (x) => x.file === master && x.analysedAt >= file.at);
  const analysis = latest(an, (x) => x.analysedAt);
  return { file, ...(master ? { master } : {}),
    ...(l.ok ? { lettering: l.record } : {}),
    ...(c.ok ? { confirmation: c.record } : {}),
    ...(analysis ? { analysis } : {}) };
}

/** Reads every fact for a piece, through the store handle given (a
 * transaction's, when a decision rests on it). */
export async function marketingArabicFacts(
  s: MarketingStoreOps, client: string, piece: string,
): Promise<MarketingArabicFacts> {
  const texts = latest<MarketingPieceTexts>(
    await all(s, client, "piece-texts", (t) => t.piece === piece),
    (t) => t.version);
  const reviews = await all(s, client, "arabic-review",
    (r) => "piece" in r.subject && r.subject.piece === piece);
  const review = latest<MarketingArabicReview>(reviews,
    (r) => `${r.at}|${r.id}`);
  const set = await s.get(client, "settings", client);
  return {
    ...(texts ? { texts } : {}), ...(review ? { review } : {}),
    ...await sheet(s, client),
    arabicCheckOn: set.ok ? set.record.arabicCheck : true,
    ...await fileFacts(s, client, piece),
  };
}
