// Content gates of the SEO and GEO blacklist (LEDGER 4tc): the answer
// block under every H1 and H2 (21), chunking (23), HTML tables (28),
// FAQ length (34), dates and authors on articles (35), duplicate copy
// (38). Words are counted on spaces, in English and in Arabic.
import { indexable, isArticle, msg } from './seo-geo-util.mjs';
import { words, opensQuestions } from './seo-geo-page.mjs';
import { isSignedScreen } from './signed-screen.mjs';

const HOME = /\/\/[^/]+\/((en|ar)\/)?(index(\.html)?)?$/;

export const BLUF = [40, 60];
const MAX_FAQ = 79;
const MAX_PARA = 150;
const MAX_RUN = 400;

// a client's own Privacy or Terms text is carried word for word, so no
// answer block can be asked of it
const LEGAL = /\/(privacy|terms)(\.html)?$/;

function blufOf(pg, h) {
  if (opensQuestions(h)) return [];
  const at = `${pg.url} h${h.level} "${h.text.slice(0, 40)}"`;
  if (h.answer === null) return [msg(at, 'no answer paragraph directly '
    + 'under the heading')];
  const n = words(h.answer);
  return n < BLUF[0] || n > BLUF[1] ? [msg(at, `the answer block is `
    + `${n} words, want ${BLUF[0]} to ${BLUF[1]}`)] : [];
}

export const bluf = (site) => indexable(site)
  .filter((pg) => !LEGAL.test(pg.url)).flatMap((pg) => pg.p.headings
    .slice(HOME.test(pg.url) && isSignedScreen(pg.p.headings,
      site.config?.signedScreen) ? 1 : 0)
    .flatMap((h) => blufOf(pg, h)));

export const chunking = (site) => indexable(site).flatMap((pg) => {
  const e = pg.p.flow.filter((f) => f.tag === 'p' && words(f.text)
    > MAX_PARA).map((f) => msg(pg.url, `a ${words(f.text)}-word `
    + 'paragraph is a wall of text: split it under subheadings'));
  let run = 0;
  for (const f of pg.p.flow) {
    if (/^h[1-6]$/.test(f.tag)) run = 0;
    else run += words(f.text);
    if (run > MAX_RUN) {
      e.push(msg(pg.url, `over ${MAX_RUN} words with no subheading`));
      run = 0;
    }
  }
  return e;
});

const SHOT = /table|chart|graph|comparison|matrix|جدول|مخطط|مقارنة/i;
export const htmlTables = (site) => indexable(site)
  .filter((pg) => pg.p.tables === 0)
  .flatMap((pg) => pg.p.imgs.filter((i) => SHOT.test(i.alt ?? '')
    || SHOT.test((i.src ?? '').split('/').pop())).map((i) => msg(pg.url,
    `image ${i.src} stands in for a table or chart: use an HTML table`)));

export const faqShort = (site) => indexable(site).flatMap((pg) =>
  pg.p.faq.filter((f) => words(f.a) > MAX_FAQ).map((f) => msg(pg.url,
    `the answer to "${f.q.slice(0, 40)}" is ${words(f.a)} words, `
    + `want under 80`)));

const ISO = /^\d{4}-\d{2}-\d{2}/;
export const articleDates = (site) => indexable(site)
  .filter(isArticle).flatMap((pg) => {
    const e = [];
    const t = pg.p.times.filter((x) => ISO.test(x.datetime));
    if (t.length < 2) e.push(msg(pg.url, 'an article shows fewer than '
      + 'two dates (published and last updated) as <time datetime>'));
    const au = pg.p.ldAll.find((n) => /Article|BlogPosting/.test(
      [].concat(n['@type'] ?? []).join()))?.author;
    const ref = au?.['@id'] && pg.p.ldAll.find((n) =>
      n['@id'] === au['@id']);
    const name = (ref || au)?.name ?? null;
    if (!name) e.push(msg(pg.url, 'no named author in the article markup'));
    else if (!pg.p.text.includes(name)) e.push(msg(pg.url,
      `author ${name} is not named in the visible text`));
    return e;
  });

export const duplicateCopy = (site) => {
  const seen = new Map();
  const e = [];
  for (const pg of indexable(site)) {
    for (const f of pg.p.flow) {
      if (f.tag !== 'p' || words(f.text) < 25) continue;
      const k = f.text.toLowerCase();
      const first = seen.get(k);
      if (first && first !== pg.url) e.push(msg(pg.url, 'copies a '
        + `paragraph of ${first}: "${f.text.slice(0, 40)}..."`));
      else seen.set(k, pg.url);
    }
  }
  return e;
};
