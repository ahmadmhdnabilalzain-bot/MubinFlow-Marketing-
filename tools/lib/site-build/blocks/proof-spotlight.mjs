// The givers' names are the index; choosing one puts their words in the
// light. Radio buttons: arrow keys walk the names.
import { esc, quoted } from './kit-b.mjs';

export default quoted({
  id: 'proof-spotlight',
  min: 2,
  when: 'who said it matters as much as what was said',
  not: 'the givers are unnamed or there is one quote',
  html(d, p) {
    const g = `ps${p.n}`;
    const parts = d.quotes.map((q, i) => `<input type="radio" name="${g}" `
      + `id="${g}-${i}"${i ? '' : ' checked'}>\n<label for="${g}-${i}"><b>${
        esc(q.who)}</b>${q.role ? `<span>${esc(q.role)}</span>` : ''
      }</label>\n<blockquote><p>${esc(q.quote)}</p></blockquote>`);
    return `<div class="bk-lit" style="--n:${d.quotes.length}">\n${
      parts.join('\n')}\n</div>`;
  },
});
