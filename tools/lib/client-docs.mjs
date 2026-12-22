// A document a client gave is read once, kept as facts with its source,
// and handed to the seats of every service (LEDGER 4zd). One function for
// all services, never one each.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const readFiled = (file) => fs.readFileSync(path.join(root, file), 'utf8');

// the list lines and paragraphs under the document's sections
const blocks = (text) => text.split(/\n(?=- |#)|\n\s*\n/)
  .map((x) => x.replace(/\s+/g, ' ').trim().replace(/^- /, ''))
  .filter((x) => x && !x.startsWith('#') && !x.startsWith('Source:'));

/** Each statement of a filed summary, in the shape of the page's facts. */
export function documentFacts(file, read = readFiled) {
  return blocks(read(file)).map((say) => ({ say,
    source: `${file}, the client's document` }));
}

export function withDocuments(brief, files, read = readFiled) {
  return { ...brief, facts: { ...brief.facts, proof: [
    ...brief.facts?.proof ?? [],
    ...files.flatMap((f) => documentFacts(f, read))] } };
}

/** Throws, naming the file, when a service's seats lack a document. */
export function assertDocumentsGiven(brief, files, service,
  read = readFiled) {
  const told = new Set(Object.values(brief.facts ?? {}).flat()
    .map((f) => f.say));
  const missing = files.filter((f) => documentFacts(f, read)
    .some((x) => !told.has(x.say)));
  if (missing.length) {
    throw new Error(`the ${service} seats were not given the filed `
      + `document(s): ${missing.join(', ')}`);
  }
}

const wordsOf = (t) => String(t).toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];

/** The document's lines the fact sheet lost: half their words missing. */
export function lostFrom(sheet, document) {
  const kept = new Set(wordsOf(sheet));
  return String(document).split(/\n+/).map((l) => l.trim())
    .filter((l) => wordsOf(l).length > 2 && wordsOf(l)
      .filter((w) => kept.has(w)).length * 2 < wordsOf(l).length);
}
