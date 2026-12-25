// What a built site holds, page by page: its words and every way a
// visitor can contact or buy from it. Read from the files alone.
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

/** The ways one page offers: links, forms and buying buttons. */
export function waysOf(html) {
  const links = [...html.matchAll(
    /<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .flatMap(([, href, words]) => {
      const kind = kindOf(href.trim());
      return kind ? [{ kind, href, words: clean(words).slice(0, 80) }] : [];
    });
  const forms = /<form\b/i.test(html) ? [{ kind: 'form', words: '' }] : [];
  const buttons = [...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)]
    .map(([, w]) => clean(w))
    .filter((w) => BUY.test(w))
    .map((w) => ({ kind: 'buy', words: w.slice(0, 80) }));
  return [...links, ...forms, ...buttons];
}

const htmlFiles = (dir, at = '') => fs.readdirSync(path.join(dir, at),
  { withFileTypes: true }).flatMap((e) => {
  const rel = at ? `${at}/${e.name}` : e.name;
  if (e.isDirectory()) return htmlFiles(dir, rel);
  return rel.endsWith('.html') && e.name !== '404.html' ? [rel] : [];
});

/** Every page of the build, in every language, sorted by file. A root
 * file that only forwards to a language holds no words and is left out. */
export function builtPages(dir) {
  return htmlFiles(dir).sort().flatMap((file) => {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    if (/http-equiv="refresh"/i.test(html)) return [];
    const body = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
    return [{ page: file, text: clean(body).slice(0, 1500),
      ways: waysOf(body) }];
  });
}

/** The fault code finds alone: a page that offers no way at all. */
export const deadEnds = (pages) => pages.filter((p) => p.ways.length === 0)
  .map((p) => ({ page: p.page, problem: 'No way to contact or buy',
    evidence: 'No contact link, form or buying button on the page',
    recommendation: 'Add the call to contact or buy to this page.',
    owner: 'web-developer' }));
