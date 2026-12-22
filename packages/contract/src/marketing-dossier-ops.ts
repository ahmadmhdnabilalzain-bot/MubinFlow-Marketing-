// What is done to a client's profile (LEDGER 4zq), as pure functions:
// add facts (a later statement replaces an earlier one, both stay), take
// one out, or a whole document, and name the client's products so two
// stay apart (4yy).
import type {
  MarketingDossier, MarketingDossierArea, MarketingDossierDocument,
  MarketingDossierFact, MarketingDossierPiece, MarketingDossierSource,
} from "./marketing-dossier";
import {
  marketingByProduct, marketingLines, marketingProductKey,
  marketingSameLine, marketingSaysWho, marketingWhoWords, marketingWords,
} from "./marketing-dossier-words.ts";

export { marketingProductKey };

export type MarketingDossierNewFact = {
  area: MarketingDossierArea; say: string; source: MarketingDossierSource;
  product?: string | undefined; key?: string | undefined;
  products?: string[] | undefined;
  unconfirmed?: boolean | undefined;
  /** The client says it now, in the live chat or on their page: only
   * this brings back a line they removed or replaced. Never set by an
   * import of a record. */
  stated?: boolean | undefined;
  comment?: MarketingDossierFact["comment"] };

export const marketingDossierLive = (f: MarketingDossierFact) =>
  !f.replacedBy && !f.removedAt;

/** The dossier's name for this product: the one already held that is
 * the same, else the name given (and kept). */
function named(d: MarketingDossier, product: string | undefined) {
  const key = product ? marketingProductKey(product) : "";
  if (!product || !key) return undefined;
  const held = d.products.find((p) => marketingProductKey(p) === key);
  if (held) return held;
  d.products.push(product.slice(0, 120));
  return product.slice(0, 120);
}

const slot = (f: { area: string; key?: string | undefined;
  product?: string | undefined }) =>
  f.key ? `${f.product ?? ""}|${f.area}|${f.key}` : null;

const bothAreWho = (a: { area: string; say: string },
  b: { area: string; say: string }) => a.area === "business"
  && b.area === "business" && marketingSaysWho(a.say)
  && marketingSaysWho(b.say);

/** Whether a held line says what a new one says. */
const repeats = (d: MarketingDossier, x: MarketingDossierFact,
  f: MarketingDossierNewFact) => x.area === f.area
  && (bothAreWho(x, f) || x.product === f.product || !x.product
    && x.products?.includes(f.product ?? "") === true
    // with one product, its lines and the business's are the same book
    || d.products.length < 2 && (!x.product || !f.product))
  && marketingSameLine(x.say, f.say, d.products);

/** A line the client removed or replaced, by product, area and words,
 * whatever record it is imported from. A line retired only by a newer
 * copy of its document, or removed with a document, is not one. */
const buried = (d: MarketingDossier, f: MarketingDossierNewFact) =>
  d.facts.some((x) => x.area === f.area && !x.withDocument
    && marketingSameLine(x.say, f.say, d.products)
    && (!x.product || !f.product || x.product === f.product)
    && (x.removedAt !== undefined
      || d.facts.some((y) => y.id === x.replacedBy)));

const same = (a: MarketingDossierSource, b: MarketingDossierSource) =>
  a.kind === b.kind && a.ref === b.ref && a.page === b.page;

/** The same said again: its source is kept with the line, and of two
 * lines of who the client is the fuller words are kept. */
function join(d: MarketingDossier, x: MarketingDossierFact,
  f: MarketingDossierNewFact): boolean {
  let changed = false;
  if (![x.source, ...x.also ?? []].some((s) => same(s, f.source))) {
    x.also = [...x.also ?? [], f.source];
    changed = true;
  }
  const words = (s: string) => marketingWhoWords(s, d.products).size;
  if (bothAreWho(x, f)) {
    if (x.product || x.products) {
      delete x.product;
      delete x.products;
      changed = true;
    }
    if (words(f.say) > words(x.say)) {
      x.say = f.say;
      changed = true;
    }
  }
  return changed;
}

type Step = { row: MarketingDossierFact | null; changed: boolean };

// an answer that only strings held lines together says nothing new
const restates = (d: MarketingDossier, f: MarketingDossierNewFact) => {
  const parts = f.say.split("; ").filter(Boolean);
  return parts.length > 1 && parts.every((say) => d.facts.some((x) =>
    marketingDossierLive(x) && repeats(d, x, { ...f, say })));
};

function addOne(d: MarketingDossier, f: MarketingDossierNewFact,
  at: string): Step {
  if (restates(d, f)) return { row: null, changed: false };
  const held = d.facts.find((x) => marketingDossierLive(x)
    && repeats(d, x, f));
  if (held) return { row: null, changed: join(d, held, f) };
  if (!f.stated && buried(d, f)) return { row: null, changed: false };
  const id = `f${d.facts.length + 1}-${Date.parse(at).toString(36)}`;
  const key = slot(f);
  if (key) {
    for (const x of d.facts.filter((x) => marketingDossierLive(x)
      && slot(x) === key)) x.replacedBy = id;
  }
  const row: MarketingDossierFact = { id, area: f.area, say: f.say, at,
    source: f.source, ...(f.product ? { product: f.product } : {}),
    ...(f.products ? { products: f.products } : {}),
    ...(f.key ? { key: f.key } : {}),
    ...(f.unconfirmed ? { unconfirmed: true } : {}),
    ...(f.comment ? { comment: f.comment } : {}) };
  d.facts.push(row);
  return { row, changed: true };
}

/** One given statement as the lines it is kept as: an answer on two
 * products divided, a long one in parts. A document's line stays with
 * the product it was filed for. */
function linesOf(d: MarketingDossier, f: MarketingDossierNewFact):
MarketingDossierNewFact[] {
  const product = named(d, f.product);
  const by = f.source.kind === "document" || f.source.kind === "link"
    || f.area === "business" && marketingSaysWho(f.say) ? null
    : marketingByProduct(f.say, d.products);
  const parts = by ?? [{ say: f.say, product, products: f.products }];
  return parts.flatMap((p) => marketingLines(p.say).map((say, i) => ({
    ...f, say, product: p.product, products: p.products,
    // one question has one answer: only a whole answer may replace
    key: i > 0 || by ? undefined : f.key })));
}

/** A new dossier with the facts added; returns it, what was new, and
 * whether anything (a further source of a held line) changed at all. */
export function marketingDossierAdd(d: MarketingDossier,
  facts: readonly MarketingDossierNewFact[], at: string):
{ dossier: MarketingDossier; added: MarketingDossierFact[];
  changed: boolean } {
  const dossier = structuredClone(d);
  const products = dossier.products.length;
  const steps = facts.flatMap((f) => linesOf(dossier, f))
    .map((f) => addOne(dossier, f, at));
  return { dossier, added: steps.map((s) => s.row)
    .filter((x): x is MarketingDossierFact => x !== null),
  changed: dossier.products.length > products
    || steps.some((s) => s.changed) };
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
  const dossier = structuredClone(d);
  const old = dossier.facts.find((x) => x.id === id
    && marketingDossierLive(x));
  if (!old || !say.trim()) return null;
  if (marketingWords(say) === marketingWords(old.say)) return d;
  const row: MarketingDossierFact = { id: `f${dossier.facts.length + 1}-${
    Date.parse(at).toString(36)}`, area: old.area, say: say.trim()
    .slice(0, 4000), at, source: { kind: "client-page",
    ref: "changed by the client on their profile" },
  ...(old.product ? { product: old.product } : {}),
  ...(old.products ? { products: old.products } : {}),
  ...(old.key ? { key: old.key } : {}),
  ...(old.comment ? { comment: old.comment } : {}) };
  old.replacedBy = row.id;
  dossier.facts.push(row);
  return dossier;
}

// a file or a page the client gave, by its id
const fromDocument = (s: MarketingDossierSource, id: string) =>
  (s.kind === "document" || s.kind === "link") && s.ref === id;

/** Files a document. A newer copy that was read, under the same name
 * and for the same product, takes the older one's facts out of use. */
export function marketingDossierDocument(d: MarketingDossier,
  doc: MarketingDossierDocument): MarketingDossier {
  const dossier = structuredClone(d);
  const product = named(dossier, doc.product);
  for (const old of dossier.documents.filter((x) => doc.sheet
    && !x.removedAt && x.name === doc.name && x.id !== doc.id
    && x.product === product)) {
    old.removedAt = doc.at;
    for (const f of dossier.facts) {
      if (fromDocument(f.source, old.id)) {
        f.replacedBy ??= doc.id;
      }
    }
  }
  dossier.documents = [...dossier.documents.filter((x) => x.id !== doc.id),
    { ...doc, ...(product ? { product } : {}) }];
  return dossier;
}

/** The client takes a whole document out, with all that came from it
 * alone; a line also said elsewhere stays, from there. */
export function marketingDossierDocumentRemove(d: MarketingDossier,
  id: string, at: string): MarketingDossier | null {
  const dossier = structuredClone(d);
  const doc = dossier.documents.find((x) => x.id === id && !x.removedAt);
  if (!doc) return null;
  doc.removedAt = at;
  for (const f of dossier.facts) {
    const all = [f.source, ...f.also ?? []];
    const [first, ...rest] = all.filter((s) =>
      !fromDocument(s, id));
    if (all.length === rest.length + (first ? 1 : 0)) continue;
    if (!first) {
      if (!f.removedAt) Object.assign(f, { removedAt: at, withDocument: id });
      continue;
    }
    f.source = first;
    if (rest.length) f.also = rest;
    else delete f.also;
  }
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
    || !d.facts.some((f) => [f.source, ...f.also ?? []].some((s) =>
      fromDocument(s, x.id)))))
    .map((x) => `${d.client}: the document "${x.name}" has no fact sheet`);
