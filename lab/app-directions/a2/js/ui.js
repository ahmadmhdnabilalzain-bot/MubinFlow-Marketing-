// Small builders shared by every screen. Strings in, HTML out.
import { icon } from './icons.js';
export { icon };

export const ctx = { lang: 'en', t: (k) => k, n: (x) => x };

export const nav = (to) => `href="#/${to}"`;

/** A wide glass pill button. kind: 'main' (gold label) or 'quiet'. */
export function pill(label, to, kind = 'main', ico = 'arrow') {
  const tag = to ? `a ${nav(to)}` : 'button type="button"';
  const end = to ? 'a' : 'button';
  return `<${tag} class="pillbtn ${kind} press"><span>${label}</span>`
    + `${icon(ico, 'flip')}</${end}>`;
}

/** A 4 px glowing dot with neutral text. */
export const status = (text, sub = '', off = false) =>
  `<div class="status"><i class="dot${off ? ' off' : ''}"></i>`
  + `<div><div class="hi">${text}</div>`
  + (sub ? `<div class="mid sm">${sub}</div>` : '') + '</div></div>';

export const jump = (label, count, to) =>
  `<a ${nav(to)} class="jump press"><span>${label}</span>`
  + `<span class="mid"><b class="num">${ctx.n(count)}</b>`
  + `${icon('chevron', 'flip')}</span></a>`;

/** The progress track: a thin line, gold glow where done, a node. */
export function track(labels, at, frac) {
  const pct = ((at + frac) / (labels.length - 1)) * 100;
  return `<div class="track" data-layout-id="track" role="img" `
    + `aria-label="${labels[at]}"><div class="rail"><i class="done" `
    + `style="inline-size:${pct}%"></i><i class="node" `
    + `style="inset-inline-start:${pct}%"></i>`
    + labels.map((_, i) => `<b class="stop${i <= at ? ' on' : ''}" `
      + `style="inset-inline-start:${(i / (labels.length - 1)) * 100}%"></b>`)
      .join('')
    + `</div><div class="tlabels">${labels.map((l, i) =>
      `<span class="${i === at ? 'now' : 'mid'}">${l}</span>`).join('')}`
    + '</div></div>';
}

export const skel = (rows) => rows.map((r) =>
  `<i class="sk" style="--h:${r[0]}px;--w:${r[1] || '100%'}"></i>`).join('');

/** Empty, error and offline blocks. */
export function block(kind, ico, title, text, act = '') {
  return `<div class="blk" role="${kind === 'error' ? 'alert' : 'status'}">`
    + `<span class="blkico">${icon(ico, '', 22)}</span>`
    + `<div class="lead hi">${title}</div><p
      class="mid">${text}</p>${act}</div>`;
}
