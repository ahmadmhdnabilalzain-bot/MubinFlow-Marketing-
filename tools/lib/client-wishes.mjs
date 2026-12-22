// A client's standing wishes and the facts they told us (LEDGER 4zh),
// kept by client with their exact words, the date and the piece. Every
// later writer, designer and judge of the client reads them, in every
// service. A newer wish wins over an older one it contradicts. The
// client sees the list and may remove a line. `records` is the service's
// own store (get, put).
import fs from 'node:fs';
import path from 'node:path';

export const WISHES = 'client-wishes';
const MOST = 60;

export const emptyBook = () => ({ version: 1, wishes: [], facts: [] });

export const readBook = async (records, client) =>
  (await records.get(WISHES, client)) ?? emptyBook();

const live = (x) => !x.removedAt && !x.replacedBy;
export const liveWishes = (book) => book.wishes.filter(live);
export const liveFacts = (book) => book.facts.filter((f) => !f.removedAt);

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();
const newId = (prefix, list, at) =>
  `${prefix}-${Date.parse(at).toString(36)}-${list.length + 1}`;

function addWish(book, w, meta) {
  if (liveWishes(book).some((x) => norm(x.say) === norm(w.say))) return null;
  const id = newId('w', book.wishes, meta.at);
  const { replaces = [], ...rest } = w;
  const older = liveWishes(book).filter((x) => replaces.includes(x.id));
  for (const x of older) x.replacedBy = id;
  const row = { id, ...rest, words: meta.words, at: meta.at,
    piece: meta.piece, order: meta.order, service: meta.service };
  book.wishes.push(row);
  return { wish: row, older };
}

function addFact(book, say, meta) {
  if (liveFacts(book).some((x) => norm(x.say) === norm(say))) return null;
  const row = { id: newId('f', book.facts, meta.at), say,
    words: meta.words, at: meta.at, piece: meta.piece,
    order: meta.order, service: meta.service, confirmed: false };
  book.facts.push(row);
  return row;
}

/** Keeps the wishes and facts of one reading; returns what was new.
 * `meta`: { words, at, piece, order, service }. */
export async function keepReading(records, client, reading, meta) {
  const book = await readBook(records, client);
  const wishes = reading.wishes.map((w) => addWish(book, w, meta))
    .filter(Boolean);
  const facts = reading.facts.map((f) => addFact(book, f, meta))
    .filter(Boolean);
  book.wishes = book.wishes.slice(-MOST);
  book.facts = book.facts.slice(-MOST);
  await records.put(WISHES, client, book);
  return { wishes, facts };
}

async function change(records, client, id, fn) {
  const book = await readBook(records, client);
  const row = [...book.wishes, ...book.facts].find((x) => x.id === id);
  if (!row || row.removedAt) return false;
  fn(row);
  await records.put(WISHES, client, book);
  return true;
}

/** The client removes a line; it is kept as history, never applied. */
export const removeLine = (records, client, id, at) =>
  change(records, client, id, (x) => { x.removedAt = at; });

/** The client says a fact we played back is right. */
export const confirmFact = (records, client, id, at) =>
  change(records, client, id, (x) => {
    x.confirmed = true; x.confirmedAt = at;
  });

/** The brief every agent reads: the wishes as `standingWishes`, the
 * confirmed facts among its facts, and the client's latest language
 * wish as the order's languages. */
export function briefWith(brief, book) {
  const wishes = liveWishes(book);
  const facts = liveFacts(book).filter((f) => f.confirmed);
  if (!wishes.length && !facts.length) return brief;
  const lang = wishes.filter((w) => w.languages).at(-1)?.languages;
  return { ...brief,
    ...(wishes.length ? { standingWishes: wishes.map((w) => w.say) } : {}),
    ...(facts.length ? { facts: { ...brief.facts, fromClient: facts.map(
      (f) => ({ say: f.say, source: 'the client, in a comment' })) } }
      : {}),
    ...(lang ? { languages: lang } : {}) };
}

// the same file name the service records give a key (records.ts)
const safe = (s) => encodeURIComponent(s).replace(/_/g, '_5F')
  .replace(/%/g, '_');

/** The book read from the service folder, for the tools that run
 * outside the service (a website order's context). */
export function bookFromFolder(folder, client) {
  if (!folder || !client) return emptyBook();
  try {
    return JSON.parse(fs.readFileSync(path.join(folder, 'service',
      safe(WISHES), `${safe(client)}.json`), 'utf8')).value;
  } catch { return emptyBook(); }
}

/** The line of the order context a maker and its judge read; '' when
 * the client has no wishes. */
export function wishContext(book) {
  const wishes = liveWishes(book);
  if (!wishes.length) return '';
  return 'Standing wishes of this client, from their own comments (a '
    + 'concept or wording that breaks one is returned; a wish only '
    + 'narrows what is made, it never allows anything): '
    + `${JSON.stringify(wishes.map((w) => w.say))}\n`;
}
