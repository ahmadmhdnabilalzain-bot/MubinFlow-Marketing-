// What is done to a client's profile (LEDGER 4zq), as pure functions:
// add facts (a later statement replaces an earlier one, both stay), take
// one out, and name the client's products so two stay apart (4yy).
import type {
  MarketingDossier, MarketingDossierArea, MarketingDossierDocument,
  MarketingDossierFact, MarketingDossierPiece, MarketingDossierSource,
} from "./marketing-dossier";

export type MarketingDossierNewFact = {
  area: MarketingDossierArea; say: string; source: MarketingDossierSource;
  product?: string | undefined; key?: string | undefined;
  unconfirmed?: boolean | undefined;
  /** The client says it now, in the live chat or on their page: only
   * this brings back a line they removed or replaced. Never set by an
   * import of a record. */
  stated?: boolean | undefined;
  comment?: MarketingDossierFact["comment"] };

/** A product's name as it is compared: no brand before it, no case. */
export const marketingProductKey = (name: string) => name
  .split(/\s[-–—:]\s/).at(-1)!.toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const sameWords = (a: string, b: string) =>
  marketingProductKey(a) === marketingProductKey(b);
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,
  " ").trim();

export const marketingDossierLive = (f: MarketingDossierFact) =>
  !f.replacedBy && !f.removedAt;

/** The dossier's name for this product: the one already held that is
 * the same, else the name given (and kept). */
function named(d: MarketingDossier, product: string | undefined) {
  if (!product || !marketingProductKey(product)) return undefined;
  const held = d.products.find((p) => sameWords(p, product));
  if (held) return held;
  d.products.push(product.slice(0, 120));
  return product.slice(0, 120);
}

const slot = (f: { area: string; key?: string | undefined;
  product?: string | undefined }) =>
  f.key ? `${f.product ?? ""}|${f.area}|${f.key}` : null;

/** A line the client removed or replaced, by product, area and words,
 * whatever record it is imported from. A line retired only by a newer
 * copy of its document is not one. */
const buried = (d: MarketingDossier, area: string, say: string,
  product: string | undefined) => d.facts.some((x) => x.area === area
  && norm(x.say) === norm(say)
  && (!x.product || !product || x.product === product)
  && (x.removedAt !== undefined
    || d.facts.some((y) => y.id === x.replacedBy)));

function addOne(d: MarketingDossier, f: MarketingDossierNewFact,
  at: string): MarketingDossierFact | null {
  const say = f.say.trim().slice(0, 1200);
  if (!say) return null;
  const product = named(d, f.product);
  const live = d.facts.filter(marketingDossierLive);
  // said once is kept once
  if (live.some((x) => x.product === product && x.area === f.area
    && norm(x.say) === norm(say))) return null;
  if (!f.stated && buried(d, f.area, say, product)) return null;
  const id = `f${d.facts.length + 1}-${Date.parse(at).toString(36)}`;
  const key = slot({ ...f, product });
  if (key) {
    for (const x of live.filter((x) => slot(x) === key)) x.replacedBy = id;
  }
  const row: MarketingDossierFact = { id, area: f.area, say, at,
    source: f.source, ...(product ? { product } : {}),
    ...(f.key ? { key: f.key } : {}),
    ...(f.unconfirmed ? { unconfirmed: true } : {}),
    ...(f.comment ? { comment: f.comment } : {}) };
  d.facts.push(row);
  return row;
}

/** A new dossier with the facts added; returns it and what was new. */
export function marketingDossierAdd(d: MarketingDossier,
  facts: readonly MarketingDossierNewFact[], at: string):
{ dossier: MarketingDossier; added: MarketingDossierFact[] } {
  const dossier = structuredClone(d);
  const added = facts.map((f) => addOne(dossier, f, at))
    .filter((x): x is MarketingDossierFact => x !== null);
  return { dossier, added };
}

function edit(d: MarketingDossier, id: string,
  fn: (f: MarketingDossierFact) => void): MarketingDossier | null {
  const dossier = structuredClone(d);
  const row = dossier.facts.find((x) => x.id === id);
  if (!row || row.removedAt) return null;
  fn(row);
  return dossier;
}

/** The client takes a line out; kept as history, never read again. */
export const marketingDossierRemove = (d: MarketingDossier, id: string,
  at: string) => edit(d, id, (f) => { f.removedAt = at; });

/** The client says a line is right. */
export const marketingDossierConfirm = (d: MarketingDossier, id: string,
  at: string) => edit(d, id, (f) => {
    delete f.unconfirmed;
    f.confirmedAt = at;
  });

/** The client rewrites a line: the old one stays, replaced. */
export function marketingDossierChange(d: MarketingDossier, id: string,
  say: string, at: string): MarketingDossier | null {
  const old = d.facts.find((x) => x.id === id && marketingDossierLive(x));
  if (!old || !say.trim()) return null;
  const { dossier, added } = marketingDossierAdd(d, [{ area: old.area,
    product: old.product, say, stated: true,
    source: { kind: "client-page",
      ref: "changed by the client on their profile" } }], at);
  const row = added[0];
  if (!row) return d;
  if (old.key) row.key = old.key;
  dossier.facts.find((x) => x.id === id)!.replacedBy = row.id;
  return dossier;
}

/** Files a document; a newer copy under the same name takes the older
 * one's facts out of use. */
export function marketingDossierDocument(d: MarketingDossier,
  doc: MarketingDossierDocument): MarketingDossier {
  const dossier = structuredClone(d);
  const product = named(dossier, doc.product);
  for (const old of dossier.documents.filter((x) => !x.removedAt
    && x.name === doc.name && x.id !== doc.id)) {
    old.removedAt = doc.at;
    for (const f of dossier.facts) {
      if (f.source.kind === "document" && f.source.ref === old.id) {
        f.replacedBy ??= doc.id;
      }
    }
  }
  dossier.documents = [...dossier.documents.filter((x) => x.id !== doc.id),
    { ...doc, ...(product ? { product } : {}) }];
  return dossier;
}

export function marketingDossierApproved(d: MarketingDossier,
  piece: MarketingDossierPiece): MarketingDossier {
  return { ...d, approved: [...d.approved.filter((x) => x.id !== piece.id),
    piece] };
}

/** Documents no fact sheet covers: each is a fault (4zq, F). */
export const marketingDossierUncovered = (d: MarketingDossier) =>
  d.documents.filter((x) => !x.removedAt && (!x.sheet
    || !d.facts.some((f) => f.source.kind === "document"
      && f.source.ref === x.id)))
    .map((x) => `${d.client}: the document "${x.name}" has no fact sheet`);
