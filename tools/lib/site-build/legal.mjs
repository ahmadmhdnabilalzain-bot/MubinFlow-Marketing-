// The body of a Privacy or Terms page: the client's own text in its own
// order, escaped, with list items gathered into lists. Nothing is moved,
// cut or designed around.
import { tagOf } from './html.mjs';

export function legalBody(doc) {
  const nodes = [...doc.lead, ...doc.sections.flat()];
  let out = '';
  let open = false;
  for (const n of nodes) {
    if ((n.k === 'li') !== open) out += open ? '</ul>\n' : '<ul>\n';
    open = n.k === 'li';
    out += `${tagOf(n)}\n`;
  }
  if (open) out += '</ul>\n';
  return `<section class="sec prose legal">\n<div class="wrap">\n`
    + `<div class="words">\n${out}</div>\n</div>\n</section>`;
}
