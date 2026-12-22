// Small HTML helpers of the renderer. Every word written to a page goes
// through esc.
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A list node as its tag, escaped. */
export const tagOf = (n, cls) => `<${n.k}${cls ? ` class="${cls}"` : ''}>`
  + `${esc(n.t)}</${n.k}>`;

/** A block mount with its fallback (the page reads whole without it). */
export const mount = (id, props, inner, cls = '') => `<div${cls
  ? ` class="${cls}"` : ''} data-mf-block="${id}" data-mf-props='${
  JSON.stringify(props).replace(/&/g, '\\u0026').replace(/</g, '\\u003c')
    .replace(/'/g, '\\u0027')}'>\n${inner}\n</div>`;

const LATIN = /[A-Za-z][A-Za-z0-9&'.+-]*(?: +[A-Za-z0-9&'.+-]+)*/g;
const SKIP = /^<(style|script|title|textarea)\b/i;

/** An Arabic page with every run of Latin text isolated (<bdi>), so a
 * product name never reorders the sentence around it. Words unchanged;
 * tags, attributes, entities and the title are left alone. */
export function isolateLatin(html) {
  let skip = null;
  return html.split(/(<[^>]*>)/).map((part) => {
    if (part.startsWith('<')) {
      const open = SKIP.exec(part)?.[1];
      if (open) skip = open;
      else if (skip && part.startsWith(`</${skip}`)) skip = null;
      return part;
    }
    if (skip) return part;
    return part.split(/(&[a-z#0-9]+;)/i).map((t) => (t.startsWith('&') ? t
      : t.replace(LATIN, (m) => `<bdi>${m}</bdi>`))).join('');
  }).join('');
}
