// A client's standing wishes and the facts they told us in comments
// (LEDGER 4zh), kept in the client's one profile (4zq) with their exact
// words, the date and the piece. Every later writer, designer and judge
// of the client reads them, in every service. A newer wish wins over an
// older one it contradicts. The client sees them and may remove one.
// `records` is the service's own store (get, put).
import {
  changeDossier, dossierOfOrder, readDossier,
} from './client-dossier.mjs';
import {
  marketingDossierProduct,
} from '../../packages/contract/src/marketing-dossier-read.ts';
import {
  marketingProductKey,
} from '../../packages/contract/src/marketing-dossier-words.ts';
import { bookRows, comment, oldValue } from './client-dossier-older.mjs';

const MOST = 60;

export const emptyBook = () => ({ version: 1, wishes: [], facts: [] });

// The book is a view of the client's one profile (4zq): wishes are its
// standing answers and refusals, facts the answers a comment gave. An
// old book is read into the profile once and never written again.
const lineOf = (f) => ({ id: f.id, say: f.say, at: f.at,
  ...f.comment, ...(f.product ? { product: f.product } : {}),
  ...(f.removedAt ? { removedAt: f.removedAt } : {}),
  ...(f.replacedBy ? { replacedBy: f.replacedBy } : {}) });

export function bookOf(dossier) {
  const said = dossier.facts.filter((f) => f.comment);
  return { version: 1,
    wishes: said.filter((f) => f.area !== 'answer').map(lineOf),
    facts: said.filter((f) => f.area === 'answer').map((f) => ({
      ...lineOf(f), confirmed: !f.unconfirmed })) };
}

export const readBook = async (records, client) =>
  bookOf(await readDossier(records, client));

const live = (x) => !x.removedAt && !x.replacedBy;
export const liveWishes = (book) => book.wishes.filter(live);
export const liveFacts = (book) => book.facts.filter((f) => !f.removedAt);

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();
const newId = (prefix, list, at) =>
  `${prefix}-${Date.parse(at).toString(36)}-${list.length + 1}`;

const rowOf = (id, area, say, meta, extra = {}) => ({ id, area, say,
  at: meta.at, source: { kind: 'comment',
    ref: `${meta.service}: ${meta.piece || 'a piece'}` },
  comment: comment({ ...meta, ...extra, say }) });

function addWish(dossier, w, meta) {
  const book = bookOf(dossier);
  if (liveWishes(book).some((x) => norm(x.say) === norm(w.say))) return null;
  const id = newId('w', book.wishes, meta.at);
  const { replaces = [], ...rest } = w;
  const older = liveWishes(book).filter((x) => replaces.includes(x.id));
  for (const f of dossier.facts) {
    if (older.some((x) => x.id === f.id)) f.replacedBy = id;
  }
  dossier.facts.push(rowOf(id, rest.ban?.length ? 'refusal' : 'wish',
    rest.say, meta, rest));
  return { wish: { id, ...rest, ...comment({ ...meta, ...rest }),
    at: meta.at }, older };
}

function addFact(dossier, say, meta) {
  const book = bookOf(dossier);
  if (liveFacts(book).some((x) => norm(x.say) === norm(say))) return null;
  const id = newId('f', book.facts, meta.at);
  const product = marketingDossierProduct(dossier, meta.product,
    meta.business);
  dossier.facts.push({ ...rowOf(id, 'answer', say, meta),
    ...(product ? { product } : {}), unconfirmed: true });
  return { id, say, ...comment({ ...meta, say }), at: meta.at,
    confirmed: false };
}

/** Keeps the wishes and facts of one reading; returns what was new.
 * `meta`: { words, at, piece, order, service, product?, business? }. */
export async function keepReading(records, client, reading, meta) {
  await readDossier(records, client);
  let kept = { wishes: [], facts: [] };
  await changeDossier(records, client, (dossier) => {
    kept = {
      wishes: reading.wishes.slice(0, MOST)
        .map((w) => addWish(dossier, w, meta)).filter(Boolean),
      facts: reading.facts.slice(0, MOST)
        .map((f) => addFact(dossier, f, meta)).filter(Boolean) };
    return dossier;
  });
  return kept;
}

async function change(records, client, id, fn) {
  await readDossier(records, client);
  let done = false;
  await changeDossier(records, client, (dossier) => {
    const row = dossier.facts.find((x) => x.id === id);
    done = Boolean(row && !row.removedAt);
    if (!done) return null;
    fn(row);
    return dossier;
  });
  return done;
}

/** The client removes a line; it is kept as history, never applied. */
export const removeLine = (records, client, id, at) =>
  change(records, client, id, (x) => { x.removedAt = at; });

/** The client says a fact we played back is right. */
export const confirmFact = (records, client, id, at) =>
  change(records, client, id, (x) => {
    delete x.unconfirmed; x.confirmedAt = at;
  });

/** The brief every agent reads: the wishes as `standingWishes`, the
 * confirmed facts among its facts, and the client's latest language
 * wish as the order's languages. */
export function briefWith(brief, book) {
  const wishes = liveWishes(book);
  // a fact told of one product is not the other's (4yy)
  const facts = liveFacts(book).filter((f) => f.confirmed
    && !f.replacedBy && (!f.product || !brief.business
      || marketingProductKey(f.product)
        === marketingProductKey(brief.business)));
  if (!wishes.length && !facts.length) return brief;
  const lang = wishes.filter((w) => w.languages).at(-1)?.languages;
  return { ...brief,
    ...(wishes.length ? { standingWishes: wishes.map((w) => w.say) } : {}),
    ...(facts.length ? { facts: { ...brief.facts, fromClient: facts.map(
      (f) => ({ say: f.say, source: 'the client, in a comment' })) } }
      : {}),
    ...(lang ? { languages: lang } : {}) };
}

/** The book read from the service folder, for the tools that run
 * outside the service (a website order's context). */
export function bookFromFolder(folder, client) {
  if (!folder || !client) return emptyBook();
  const d = dossierOfOrder({ client },
    { MARKETING_SERVICE_FOLDER: folder });
  if (d.facts.length) return bookOf(d);
  // a book written before the profile, not yet moved into it
  return bookOf({ facts: bookRows(oldValue(folder, client)) });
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
