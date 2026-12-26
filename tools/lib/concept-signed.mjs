// What code can see in a concept against the order's signed brief (am-19,
// LEDGER 4mq): an action label that names no product, a product shown
// with another's action, a header with no language switch, a page link
// outside the signed list. Read from the order's own records, never from
// constants of one client. A fact the order does not store is not
// guessed: its check stays silent. Pure but for reading the order files.
import fs from 'node:fs';
import { filedFile, unreadOf } from './needed-file.mjs';
import { paperPath } from './paper.mjs';
import { parseJson } from './own-record.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const words = (s) => String(s ?? '').toLowerCase().replace(/&/g, ' and ')
  .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
/** A product or page name as a reader says it, without the brand. */
const keyOf = (s) => words(s).replace(/\bmubinflow\b/g, ' ')
  .replace(/^\s*for\b/, '').replace(/\s+/g, ' ').trim();
const names = (s, k) => k !== '' && ` ${words(s)} `.includes(` ${k} `);

const readJson = (f, order) => {
  try {
    return parseJson(fs.readFileSync(paperPath(order, f), 'utf8'));
  } catch { return null; }
};
const readText = (f, order) => {
  try { return fs.readFileSync(paperPath(order, f), 'utf8'); } catch {
    return '';
  }
};

const QUOTE = /["\u201c]([^"\u201d]{1,40})["\u201d]/;

/** The product and signed action of each row of a markdown table whose
 * action cell holds a quoted label ("Start"), as the brief writes it. */
function tableActions(text) {
  const out = [];
  for (const line of String(text).split('\n')) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((x) => x.trim());
    const q = cells.slice(1).join(' ').match(QUOTE);
    if (cells.length >= 2 && q) out.push({ product: cells[0],
      verb: q[1].trim() });
  }
  return out;
}

const LANGS = [['english', /english|^en$/i], ['arabic', /arabic|^ar$/i]];
const langsOf = (s) => LANGS.filter(([, re]) => re.test(String(s ?? '')))
  .map(([n]) => n);

/** The signed facts of the order that these checks need: `actions`
 * ({product, verb}), `languages` and `pages` (names); each undefined
 * when the order does not store it. `unread`: why a file the order does
 * name could not be read. */
export function signedFactsOf(order) {
  const facts = {};
  const sheet = filedFile(order, 'website-brief');
  const unread = [sheet && unreadOf('signed website sheet', sheet, order),
    order?.intake?.file && unreadOf('intake', order.intake.file, order)]
    .filter(Boolean);
  if (unread.length > 0) facts.unread = unread;
  const body = sheet ? readJson(sheet, order)?.body : null;
  if (body) {
    const pages = list(body.pages).map((p) => p.name).filter(Boolean);
    if (pages.length > 0) facts.pages = pages;
    const l = list(body.languages?.languages);
    if (l.length > 0) facts.languages = l;
  }
  const file = order?.intake?.file;
  if (!file) return facts;
  const raw = readText(file, order);
  const intake = order.intake.kind === 'stand-in' ? null
    : readJson(file, order);
  const rows = tableActions(intake ? [...Object.values(intake.brief ?? {}),
    ...list(intake.deliverables?.list)].join('\n') : raw);
  if (rows.length > 0) facts.actions = rows;
  const spoken = langsOf(intake?.floor?.language?.value
    ?? intake?.floor?.language);
  if (!facts.languages && spoken.length > 0) {
    facts.languages = spoken;
  }
  return facts;
}

/** The sentences of a concept's words with the field each is in. */
function sentencesOf(c) {
  const parts = [['heroTreatment', c.heroTreatment],
    ['pagePicture.prompt', c.pagePicture?.prompt ?? c.pagePicturePrompt],
    ['suite.how', c.suite?.how],
    ...list(c.layout).map((x) => ['layout', x])];
  return parts.flatMap(([field, t]) => String(t ?? '')
    .split(/(?<=[.;!?])\s+|\n+/).filter(Boolean).map((s) => ({ field,
      s })));
}

/** Quoted labels of a sentence, as a reader sees them. */
const quoted = (s) => [...s.matchAll(new RegExp(QUOTE, 'g'))]
  .map((m) => m[1].trim());

/** Names of every product the order has: the suite record's and the
 * signed actions'. */
function productsOf(suite, facts) {
  const all = [...list(suite?.live), ...list(suite?.next),
    ...list(suite?.coming), ...list(facts.actions).map((a) => a.product)];
  return [...new Set(all.map(keyOf).filter(Boolean))];
}

/** Bare action label, and an action that is not the product's own. */
function labelProblems(c, facts, suite) {
  const verbs = list(facts.actions);
  if (verbs.length === 0) return [];
  const products = productsOf(suite, facts);
  const out = [];
  for (const { field, s } of sentencesOf(c)) {
    const named = products.filter((p) => names(s, p));
    for (const q of quoted(s)) {
      const owners = verbs.filter((a) => words(a.verb) === words(q));
      if (owners.length === 0) continue;
      const at = `concept ${c.id}: ${field}`;
      if (named.length === 0) {
        out.push(`${at} shows the action "${q}" and names no product in `
          + `the same sentence; say "${q}" with its product`);
      } else if (!owners.some((a) => named.includes(keyOf(a.product)))) {
        const own = verbs.find((a) => named.includes(keyOf(a.product)));
        out.push(`${at} shows "${q}" with ${named.join(', ')}; the signed `
          + `action is "${own?.verb ?? 'none'}"`);
      }
    }
  }
  return out;
}

const SWITCH = new RegExp('\\blanguage\\b[^.;]{0,30}\\b(switch|toggle|'
  + 'selector|picker|menu)\\b|\\b(switch|toggle|selector|picker)\\b[^.;]'
  + '{0,30}\\blanguage\\b|\\bEN\\s*[/|]\\s*AR\\b', 'i');

/** More than one language signed: the layout names a language switch. */
function switchProblems(c, facts) {
  if (list(facts.languages).length < 2) return [];
  return SWITCH.test(list(c.layout).join(' ')) ? []
    : [`concept ${c.id}: layout names no language switch; the signed `
      + `brief has ${facts.languages.join(' and ')}`];
}

const SKIP = /wordmark|logo|language|switch|toggle|action|button|anchor|`|#/i;

/** The header's link labels: the items that begin "Header". */
function headerLabels(c) {
  return list(c.layout).filter((x) => /^\s*header\b/i.test(x)).flatMap((x) =>
    String(x).replace(/^\s*header\s*[:\-]?\s*/i, '').split(/[,;]/))
    .map((l) => l.trim().replace(/^["\u201c]|["\u201d]$/g, ''))
    .filter((l) => l && l.split(/\s+/).length <= 3 && !SKIP.test(l));
}

/** Every page a header link names is in the signed page list. */
function pageProblems(c, facts) {
  const pages = list(facts.pages).map(keyOf);
  if (pages.length === 0) return [];
  const verbs = list(facts.actions).map((a) => words(a.verb));
  return headerLabels(c).filter((l) => !verbs.includes(words(l))
    && !pages.some((p) => names(l, p) || names(p, keyOf(l))))
    .map((l) => `concept ${c.id}: the header links to "${l}", a page that `
      + `is not in the signed page list (${list(facts.pages).join(', ')}); `
      + 'make it an anchor on the same page or drop it');
}

/** Why an approved concept breaks a signed fact that code can read. */
export function signedProblems(body, order, suite, facts) {
  const f = facts ?? signedFactsOf(order);
  const approved = list(body?.landingConcepts)
    .filter((c) => c.status === 'approved');
  return [...list(f.unread), ...approved.flatMap((c) => [
    ...labelProblems(c, f, suite), ...switchProblems(c, f),
    ...pageProblems(c, f)])];
}

/** The sentence that names the four rules for the maker (am-19). */
export const SIGNED_NOTE = 'Code checks four things in the words a reader '
  + 'sees: an action label such as "Start" always names its product in '
  + 'the same sentence; a product shows only its own signed action; every '
  + 'concept\'s layout names a language switch when the brief has two '
  + 'languages; and a header link goes only to a page in the signed page '
  + 'list (anything else is an anchor on the same page).';
