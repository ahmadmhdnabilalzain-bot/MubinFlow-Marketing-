// A document a client gave reaches the seats of every service through one
// place alone, the client's profile (LEDGER 4zd, 4zq): it is read once,
// kept there as facts with its source, and no service reads a document
// of its own. Here: what a profile holds of a document for a product,
// and the check that a seat's brief carries it.
import {
  marketingDossierData, marketingDossierFor,
} from '../../packages/contract/src/marketing-dossier-read.ts';

/** The profile's facts from documents, for one product. */
export const documentFacts = (dossier, product) =>
  marketingDossierFor(dossier, { product }).facts.filter((f) =>
    f.source.kind === 'document');

/** Throws, naming how many and where from, when a service's brief lacks
 * a fact the client's documents gave for its product. */
export function assertDocumentsGiven(brief, dossier, product, service) {
  const told = new Set((brief.clientFacts ?? []).map((f) => f.say));
  const missing = documentFacts(dossier, product).filter((f) =>
    !told.has(marketingDossierData(f.say)));
  if (!missing.length) return;
  const names = new Map(dossier.documents.map((d) => [d.id, d.name]));
  const from = [...new Set(missing.map((f) =>
    names.get(f.source.ref) ?? f.source.ref))];
  throw new Error(`the ${service} seats were not given ${missing.length} `
    + `fact(s) of the client's document(s): ${from.join(', ')}`);
}

const wordsOf = (t) => String(t).toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];

/** The document's lines the fact sheet lost: half their words missing. */
export function lostFrom(sheet, document) {
  const kept = new Set(wordsOf(sheet));
  return String(document).split(/\n+/).map((l) => l.trim())
    .filter((l) => wordsOf(l).length > 2 && wordsOf(l)
      .filter((w) => kept.has(w)).length * 2 < wordsOf(l).length);
}
