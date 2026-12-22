// Planted faults, part 4 (LEDGER 4tc 14, 29, 30, 32, 33, 39): each breaks
// the good fixture site in the one way its gate must catch.
import { A, HOME, SEO, edit } from './seo-geo-faults.mjs';

export const FAULTS_D = {
  'bing-verify': (f) => edit(f, HOME, '<meta name="msvalidate.01" '
    + 'content="0000000000">', ''),
  'keyword-stuffing': (f) => edit(f, A, '</main>',
    `<p>${'best seo agency dubai '.repeat(40)}</p></main>`),
  'thin-pages': (f) => edit(f, A,
    /<(p|li|dt|dd|summary)\b[^>]*>[\s\S]*?<\/\1>/g, ''),
  'brand-hub': (f) => edit(f, A, 'Example Studio L.L.C.', 'Example Studio'),
  'faq-present': (f) => edit(f, SEO, /<details>[\s\S]*<\/details>/, ''),
  glossary: (f) => { for (const k of Object.keys(f)) {
    if (/\.html$/.test(k)) f[k] = f[k].replace(/<dl>[\s\S]*?<\/dl>/, '');
  } },
};
