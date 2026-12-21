// What the assembler checks for the fx blocks before it builds (W-CAPC-
// WIRE): each refusal is a sentence the model can act on. Every picture
// a block uses is an <img> in the mount and a file of the order; the
// client's own words are the mount's content, so a block that needs
// words, phrases or faces says so when they are missing.
import { PICTURES_IN_MOUNT } from '../registry.mjs';

const srcs = (inner) => [...inner.matchAll(
  /<img\b[^>]*\ssrc\s*=\s*("([^"]*)"|'([^']*)')/gi)]
  .map((m) => (m[2] ?? m[3]).replace(/^\//, ''));
const count = (inner, re) => (inner.match(re) ?? []).length;

/** Each <img> of a mount needs words in its alt: the page is refused
 * later by the SEO gate (image-alt) when one is empty, so the model
 * is told here, while it can still change the page. */
export const altFaults = (id, inner) => [...inner.matchAll(/<img\b[^>]*>/gi)]
  .filter((m) => !/\salt\s*=\s*("[^"\s][^"]*"|'[^'\s][^']*')/i.test(m[0])
    && !/role\s*=\s*["']?presentation/i.test(m[0]))
  .map((m) => `${id}: a picture has no alt text (${(/\ssrc\s*=\s*["']([^"']*)/i
    .exec(m[0]) ?? [])[1] ?? 'no src'}); write what it shows in its alt`);

function pictures(d, props, inner, files) {
  const list = srcs(inner), out = [];
  const needs = d.id === 'cursor-image' || props.mode !== 'panels';
  if (needs && !list.length) out.push(`${d.id}: the mount must hold `
    + '<img src=(a file of the order) alt=...>; they are its pictures');
  if (list.length > 12) out.push(`${d.id}: at most 12 pictures`);
  return [...out, ...altFaults(d.id, inner),
    ...list.filter((s) => !files.includes(s)).map((s) =>
      `${d.id}: the picture "${s}" is not a file of this order`)];
}

const RULES = {
  'live-cursors': (d, p) => p.on === true ? []
    : [`${d.id}: it is off by default; set props.on to true when the `
      + 'order asks for live cursors, or take the block out'],
  'micro-tactile': (d, p) => /^[/\\]|:|\.\./.test(p.href ?? '')
    ? [`${d.id}: href must be a page of this order, written without a `
      + 'leading slash, scheme or ..'] : [],
  'text-swap': (d, p, i) => count(i, /<(li|span)\b/gi) ? []
    : [`${d.id}: the mount must hold its phrases, one <li> or <span> `
      + 'each'],
  'text-marks': (d, p, i) => p.mode === 'mark' && !count(i, /<em\b/gi)
    ? [`${d.id}: mark needs each phrase to mark wrapped in <em>`] : [],
  'paper-fx': (d, p, i) => p.mode === 'flip'
    && !(/data-face\s*=\s*["']?front/i.test(i)
      && /data-face\s*=\s*["']?back/i.test(i))
    ? [`${d.id}: flip needs two children, data-face="front" and `
      + 'data-face="back"'] : [],
  'feature-story': (d, p, i) => {
    const n = count(i, /<section\b[^>]*\sdata-feature\s*=/gi);
    const slots = count(i, /<figure\b[^>]*\sdata-slot\s*=/gi);
    const sized = count(i, /<img\b(?=[^>]*\swidth\s*=)(?=[^>]*\sheight\s*=)/gi);
    const out = [];
    if (n < 2 || n > 8) out.push(`${d.id}: write 2 to 8 `
      + '<section data-feature=id> blocks');
    if (slots !== n) out.push(`${d.id}: each feature needs one `
      + '<figure data-slot=id> for its picture');
    if (sized !== slots) out.push(`${d.id}: each slot's <img> needs `
      + 'width and height, so the page does not jump');
    return out;
  },
  'gallery-fx': (d, p, i) => p.mode === 'panels'
    && !/class\s*=\s*["'][^"']*fx-panel/i.test(i)
    ? [`${d.id}: panels needs children with class="fx-panel" holding a `
      + '<button> and a class="fx-body" element'] : [],
};

/** Faults of one fx mount; [] for a block with no fx rule. */
export function fxFaults(d, props, inner, files) {
  const out = [];
  if (PICTURES_IN_MOUNT.includes(d.id)) {
    out.push(...pictures(d, props, inner, files));
  }
  if (RULES[d.id]) out.push(...RULES[d.id](d, props, inner));
  return out;
}
