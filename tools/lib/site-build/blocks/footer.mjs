// The index footer: the site's pages set large as an index, the small
// print under them, and the business's name across the full width. The
// design system picks it ("footer": "index"); it writes no word.
import { esc } from '../html.mjs';

export const FOOTERS = ['plain', 'index'];

export const FOOTER_RULE = '"footer": "index" (the pages set large and the '
  + 'name across the full width) when the site has three or more pages '
  + 'besides home; else "plain".';

/** `p`: { links: [{href, label, attrs}], extra: html, brand }. */
export function indexFooter(p) {
  const links = p.links.map((l) => `<a href="${l.href}"${l.attrs ?? ''}>`
    + `<span>${esc(l.label)}</span><i aria-hidden="true"></i></a>`);
  return `<footer class="foot bk-foot bk-c-${p.direction ?? 'precision'}">`
    + '<div class="wrap">\n'
    + `<nav class="bk-index">\n${links.join('\n')}\n</nav>\n${p.extra}\n`
    + `</div>\n<p class="bk-name" aria-hidden="true" style="--n:${
      Math.max(4, [...p.brand].length)}"><bdi>${esc(p.brand)
    }</bdi></p>\n</footer>`;
}
