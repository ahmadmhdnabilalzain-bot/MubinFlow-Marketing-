// Poster cards as SVG: real words, drawn at 200 x 250, already in the
// right reading direction (the poster is never flipped by CSS).
const INK = '#10151c'; const PAPER = '#f4f6f8'; const VIR = '#0b6b57';
const MINT = '#4fbfa3'; const G7 = '#3a444f';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function words(c, rtl) {
  const a = rtl ? 'end' : 'start';
  return (t, x, y, size, fill, w = 600, anchor = a) => `<text x="${x}" `
    + `y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" `
    + `text-anchor="${anchor}" direction="${rtl ? 'rtl' : 'ltr'}" `
    + `style="font-family:var(--font)">${esc(t)}</text>`;
}
const fit = (t, max, w) => Math.min(max, Math.floor(w / (t.length * 0.56)));

function frame(op, tick, id) {
  return `<rect width="200" height="250" rx="16" fill="url(#shade)"/>`
    + `<rect x=".75" y=".75" width="198.5" height="248.5" rx="15.5" `
    + 'fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>'
    + (tick ? `<circle cx="${tick}" cy="2" r="17" fill="${MINT}"/>`
      + `<path d="M${tick - 8} 2l6 6 12-13" fill="none" stroke="${INK}" `
      + 'stroke-width="4" stroke-linecap="round"/>' : '');
}

export function pcard(kind, c, rtl, x, y, s, op, tick) {
  const t = words(c, rtl); const w = c.work;
  const L = rtl ? 186 : 14; const R = rtl ? 14 : 186; const e = rtl ? R : L;
  let inner = '';
  if (kind === 'post') {
    const [k, h, , b] = w.post;
    inner = `<rect width="200" height="250" rx="16" fill="url(#gp)"/>`
      + `<circle cx="${rtl ? 30 : 170}" cy="70" r="56" fill="#f4f6f8" `
      + 'opacity=".12"/>' + t(k, e, 30, 12, MINT)
      + t(h, e, 150, fit(h, 26, 172), PAPER)
      + `<rect x="${rtl ? 186 - 92 : 14}" y="188" width="92" height="30" `
      + `rx="15" fill="${PAPER}"/>`
      + t(b, rtl ? 186 - 46 : 60, 208, 12, INK, 600, 'middle');
  } else if (kind === 'ad') {
    const [k, h, b] = w.ad; const [h1, h2] = h.split('. ');
    inner = `<rect width="200" height="250" rx="16" fill="${PAPER}"/>`
      + `<circle cx="${rtl ? 10 : 190}" cy="10" r="52" fill="${MINT}"/>`
      + t(k, e, 30, 12, VIR)
      + t(h1 + (h2 ? '.' : ''), e, 138, fit(h1, 22, 172), INK)
      + (h2 ? t(h2, e, 164, fit(h2, 22, 172), INK) : '')
      + `<rect x="${rtl ? 186 - 84 : 14}" y="190" width="84" height="30" `
      + `rx="15" fill="${VIR}"/>`
      + t(b, rtl ? 186 - 42 : 56, 210, 12, PAPER, 600, 'middle');
  } else {
    const [k, n] = w.logo; const m = rtl ? 186 - 56 : 14;
    inner = `<rect width="200" height="250" rx="16" fill="${PAPER}"/>`
      + t(k, e, 30, 12, VIR)
      + `<rect x="${m}" y="56" width="56" height="56" rx="14" `
      + `fill="${VIR}"/><circle cx="${m + 28}" cy="84" r="12" `
      + `fill="${PAPER}"/><circle cx="${rtl ? m - 40 : m + 96}" cy="84" `
      + `r="26" fill="none" stroke="${INK}" stroke-width="3"/>`
      + t(n, e, 152, 16, INK)
      + `<rect x="14" y="176" width="172" height="26" rx="6" fill="${INK}"/>`
      + `<rect x="14" y="208" width="172" height="26" rx="6" fill="${G7}"/>`;
  }
  const tag = `<rect x="${rtl ? 14 : 138}" y="10" width="48" height="16" `
    + `rx="8" fill="${INK}"/>`
    + words(c, false)(w.tag, rtl ? 38 : 162, 22, 9, MINT, 600, 'middle');
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}">`
    + `<g filter="url(#sh)"><g clip-path="url(#cc)">${inner}</g>`
    + `${frame(op, tick)}</g>${tag}</g>`;
}
