// What a built site holds, page by page: its words and every way a
// visitor can contact or buy from it. Read from the files alone.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const clean = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

/** A link that leads to a page where one contacts or buys. */
const TO = new RegExp('(^|/)(contact|book|booking|order|reserve|checkout|cart'
  + '|quote|visit)', 'i');
const BUY = /add to (cart|basket)|buy|order|أضف|اشتر|اطلب/i;
const KINDS = [['phone', /^tel:/i], ['email', /^mailto:/i],
  ['whatsapp', /^(https?:)?\/\/(wa\.me|api\.whatsapp\.com)\b|^whatsapp:/i],
  ['page', TO]];

function kindOf(href) {
  return KINDS.find(([, re]) => re.test(href))?.[0];
}

const linksOf = (html) => [...html.matchAll(
  /<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)]
  .map(([, href, words]) => ({ href, words: clean(words),
    kind: kindOf(href.trim()) }));

const buttonsOf = (html) => [...html.matchAll(
  /<button\b[^>]*>([\s\S]*?)<\/button>/gi)].map(([, w]) => clean(w));

/** The likely ways one page offers: links, forms and buying buttons. The
 * address and word lists only gather candidates: they judge nothing. */
export function waysOf(html) {
  const links = linksOf(html).filter((l) => l.kind)
    .map(({ kind, href, words }) => ({ kind, href, words }));
  const forms = /<form\b/i.test(html) ? [{ kind: 'form', words: '' }] : [];
  const buttons = buttonsOf(html).filter((w) => BUY.test(w))
    .map((w) => ({ kind: 'buy', words: w }));
  return [...links, ...forms, ...buttons];
}

/** Every other thing to click, for the specialist to judge by meaning. */
export function otherOf(html) {
  return [...linksOf(html).filter((l) => !l.kind)
    .map(({ href, words }) => ({ href, words })),
  ...buttonsOf(html).filter((w) => !BUY.test(w))
    .map((words) => ({ words }))];
}

const htmlFiles = (dir, at = '') => fs.readdirSync(path.join(dir, at),
  { withFileTypes: true }).flatMap((e) => {
  const rel = at ? `${at}/${e.name}` : e.name;
  if (e.isDirectory()) return htmlFiles(dir, rel);
  return rel.endsWith('.html') && e.name !== '404.html' ? [rel] : [];
});

const bodyOf = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8')
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');

/** The print of what is judged on one page: all its words and every thing
 * to click. '' where the build holds no such page. */
export function printOf(dir, file) {
  if (!fs.existsSync(path.join(dir, file))) return '';
  const body = bodyOf(dir, file);
  return createHash('sha256').update(JSON.stringify([clean(body),
    waysOf(body), otherOf(body)])).digest('hex').slice(0, 24);
}

/** Every page of the build, in every language, sorted by file. A root
 * file that only forwards to a language holds no words and is left out. */
export function builtPages(dir) {
  return htmlFiles(dir).sort().flatMap((file) => {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    if (/http-equiv="refresh"/i.test(html)) return [];
    const body = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
    return [{ page: file, text: clean(body).slice(0, 1500),
      ways: waysOf(body), other: otherOf(body) }];
  });
}

/** The fault code finds alone, a fact and no word list: a page with no
 * link, form or button at all. */
export const deadEnds = (pages) => pages
  .filter((p) => p.ways.length === 0 && p.other.length === 0)
  .map((p) => ({ page: p.page, problem: 'No way to contact or buy',
    evidence: 'No link, form or button on the page',
    recommendation: 'Add the call to contact or buy to this page.',
    owner: 'web-developer' }));
