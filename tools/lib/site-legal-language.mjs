// The filed Arabic legal texts address one person. A language-only edit
// to the plural is PROPOSED to the client, never applied: our Arabic
// seat names the sentences, and code holds it to plural letters inside
// the same words, so no word is added, dropped or swapped.
import { seatRepaired } from './site-seat.mjs';
import { all } from './site-all.mjs';
import { wants } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const PLURAL = new Set(['و', 'ن', 'ا', 'م']);
const MOST = 3;

const words = (s) => String(s).split(/\s+/).filter(Boolean);

/** True when `to` is `from` with at most a few plural letters put in. */
export function grown(from, to) {
  let at = 0;
  const added = [...to].filter((c) => {
    if (c !== from[at]) return true;
    at += 1;
    return false;
  });
  return at === from.length && added.length <= MOST
    && added.every((c) => PLURAL.has(c));
}

/** Word for word the same, or grown to its plural. */
export const pluralOnly = (from, to) => words(from).length
  === words(to).length && words(from).every((w, i) =>
  grown(w, words(to)[i]));

const sentences = (text) => String(text ?? '').split('\n')
  .flatMap((l) => l.replace(/^#+\s*/, '').split(/(?<=[.!?؟])\s+/))
  .map((s) => s.trim()).filter(Boolean);

const RULES = 'This Arabic legal text of a UAE business addresses one '
  + 'person. For each sentence or heading that does, answer it addressing '
  + 'the reader in the plural. Change only verb and pronoun endings: no '
  + 'word added, removed or swapped, no other correction. The only '
  + 'change allowed in a word is up to three of the plural letters waw, '
  + 'nun, alef and mim put into it: leave out a sentence whose plural '
  + 'needs anything else. Copy `from` exactly. Answer one JSON object '
  + '{"changes":[{"from","to"}]}.';

const faultsOf = (filed) => (a) => list(a.changes).flatMap(({ from, to }) => {
  if (!filed.includes(from)) return [`"${from}" is not a filed sentence`];
  return pluralOnly(from, String(to)) ? []
    : [`"${to}" changes more than the address`];
}).map((fault) => ({ field: 'changes', fault }));

async function pageChanges(ctx, f, page, text) {
  const filed = sentences(text);
  const said = await seatRepaired(ctx, { role: 'arabic-editor',
    step: `legal-language-${page}`, system: RULES, facts: f,
    task: JSON.stringify(filed) }, faultsOf(filed));
  return list(said.changes).filter((c) => c.from !== c.to).map((c) =>
    ({ page, language: 'ar', from: c.from, to: c.to,
      names: ['plural address'], why: 'language' }));
}

/** The proposed language edits of every filed Arabic legal text. */
export const languageChanges = async (ctx, f) => (await all(Object
  .entries(f.legal ?? {}).filter(([, text]) => text.ar && wants(f, 'ar'))
  .map(([page, text]) => pageChanges(ctx, f, page, text.ar)))).flat();

/** A word without the punctuation around it. */
const bare = (w) => w.replace(/^[\s.,;:،؛؟!()«»]+|[\s.,;:،؛؟!()«»]+$/g, '');

/** `text` with the words an edit changed, wherever it holds them; the
 * punctuation around each stays. */
function reworded(text, edit) {
  const before = words(edit.from).map(bare);
  const now = new Map(words(edit.to).map((w, i) => [before[i], bare(w)])
    .filter(([old, next]) => old && old !== next));
  return words(text).map((w) => (now.has(bare(w))
    ? w.replace(bare(w), now.get(bare(w))) : w)).join(' ');
}

/** One proposal for each filed sentence: an edit of a sentence that
 * already has a change is made inside that change. */
export function joined(changes, edits) {
  const same = (a, b) => a.page === b.page && a.language === b.language
    && a.from === b.from;
  return [...changes.map((c) => {
    const edit = edits.find((e) => same(e, c));
    return edit ? { ...c, to: reworded(c.to, edit) } : c;
  }), ...edits.filter((e) => !changes.some((c) => same(c, e)))];
}
