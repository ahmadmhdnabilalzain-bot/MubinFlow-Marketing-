// A Privacy or Terms page: the client's own text in its own order, with a
// contents list made of its headings. No word is added, cut or moved.
import { tagOf } from '../html.mjs';
import { legalBody } from '../legal.mjs';

export function legalPageBody(page, lang) {
  const doc = page.doc[lang];
  const heads = [...doc.lead, ...doc.sections.flat()]
    .filter((n) => n.k === 'h2');
  let i = 0;
  const text = legalBody(doc).replace(/<h2>/g, () => `<h2 id="c${++i}">`);
  const list = heads.map((h, n) => `<li><a href="#c${n + 1}">${
    tagOf(h).replace(/^<h2>|<\/h2>$/g, '')}</a></li>`).join('\n');
  if (heads.length < 2) return text;
  // the title and what stands under it come first, at every width
  const open = '<div class="lg-text">\n';
  const [from, to] = [text.indexOf(open), text.indexOf('<h2 id="c1">')];
  const top = text.slice(from + open.length, to)
    .replace('<h1>', '<h1 id="h-page">');
  return `${text.slice(0, from)}<div class="lg-text lg-lead">\n${top}</div>\n`
    + `<nav class="toc" aria-labelledby="h-page">\n<ol>\n${list}\n</ol>\n`
    + `</nav>\n${open}${text.slice(to)}`;
}
