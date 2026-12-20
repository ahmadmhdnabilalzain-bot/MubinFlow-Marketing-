// Logo gate: svg hygiene (LEDGER 4ta; owner items 50, 110, 111, 114,
// 116, 124, 125, 136, 137). A master logo svg is plain outlined vector:
// no raster, no style tags, no filters or blend modes, no meshes, no
// open or duplicate paths, no stray points, coordinates on the half
// unit grid, one stroke cap, and a viewBox that fits the ink.
import { bboxOf, inkMask, render, viewBoxOf } from './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;
const onHalf = (v) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-6;

const tagsOf = (svg, name) => svg.match(new RegExp(`<${name}\\b[^>]*>`,
  'g')) ?? [];

/** Items 110, 111, 114, 136: what must not be in the file at all. */
export function bannedContentFaults(svg) {
  const out = [];
  if (/<image\b|data:image|\.(png|jpe?g|webp)["']/i.test(svg)) {
    out.push(fault(110, 'raster', 'the master carries a raster image'));
  }
  if (/base64/i.test(svg)) {
    out.push(fault(111, 'base64', 'inline base64 data in the svg'));
  }
  if (/<style\b|<\?xml-stylesheet/i.test(svg)) {
    out.push(fault(111, 'style-tag', 'a <style> tag in the svg'));
  }
  if (/<metadata\b|inkscape:|sodipodi:|xmlns:rdf|id="Layer_\d/i
    .test(svg)) {
    out.push(fault(111, 'editor-metadata', 'editor metadata left in'));
  }
  if (/<filter\b|filter\s*=|<fe[A-Z]\w*|mix-blend-mode|isolation\s*:/
    .test(svg)) {
    out.push(fault(114, 'filter-or-blend', 'a filter, shadow or blend '
      + 'mode in the master'));
  }
  if (/<mesh(gradient|row|patch)\b/i.test(svg)) {
    out.push(fault(136, 'mesh-gradient', 'a mesh gradient'));
  }
  const stops = (svg.match(/<stop\b/g) ?? []).length;
  if (stops > 4) out.push(fault(136, 'gradient-complex', `${stops} gradient `
    + 'stops in one master (at most 4)'));
  return out;
}

const pathData = (svg) => tagsOf(svg, 'path').map((t) =>
  /\sd="([^"]*)"/.exec(t)?.[1] ?? '');

/** The absolute straight anchors of a path: [[x, y], ...]. */
export function straightAnchors(d) {
  const out = [];
  let cur = [0, 0];
  for (const [, cmd, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (rest.match(NUM) ?? []).map(Number);
    if (cmd === 'M' || cmd === 'L') {
      for (let i = 0; i + 1 < n.length; i += 2) {
        cur = [n[i], n[i + 1]]; out.push(cur);
      }
    } else if (cmd === 'H') n.forEach((x) => out.push(cur = [x, cur[1]]));
    else if (cmd === 'V') n.forEach((y) => out.push(cur = [cur[0], y]));
    else if (cmd === 'C') cur = [n[n.length - 2], n[n.length - 1]];
    else if (/[a-z]/.test(cmd)) cur = [NaN, NaN];
  }
  return out;
}

/** Item 116: shape attributes and straight anchors on the half unit
 * grid, so edges do not blur on a 4K or Retina display. */
export function gridFaults(svg) {
  const bad = [];
  const attr = new RegExp('\\s(x|y|cx|cy|r|rx|ry|x1|y1|x2|y2|width|height)'
    + '="(-?[\\d.]+)(?:px)?"', 'g');
  for (const [, k, v] of svg.replace(/<svg\b[^>]*>/, '').matchAll(attr)) {
    if (!onHalf(+v)) bad.push(`${k}="${v}"`);
  }
  for (const d of pathData(svg)) {
    for (const p of straightAnchors(d)) {
      if (!p.every(onHalf)) bad.push(`anchor ${p.join(' ')}`);
    }
  }
  const vb = viewBoxOf(svg);
  if (vb && ![vb.x, vb.y, vb.w, vb.h].every(onHalf)) bad.push('viewBox');
  return bad.length ? [fault(116, 'fractional', `off the 0.5 grid: `
    + `${[...new Set(bad)].slice(0, 4).join(', ')}`)] : [];
}

/** Items 50, 124, 125: strokes, open and duplicate paths, stray
 * points, empty groups. */
export function structureFaults(svg) {
  const out = [];
  const stroked = svg.match(/<[a-z]+\b[^>]*\sstroke="(?!none)[^"]*"[^>]*>/g)
    ?? [];
  if (stroked.length) out.push(fault(50, 'unexpanded-stroke',
    `${stroked.length} stroked element(s); expand strokes to outlines`));
  const ds = pathData(svg);
  const dup = ds.filter((d, i) => d && ds.indexOf(d) !== i);
  if (dup.length) out.push(fault(50, 'duplicate-path', 'the same path is '
    + 'drawn twice (a Boolean artefact)'));
  const open = tagsOf(svg, 'path').filter((t) => !/fill="none"/.test(t)
    && !/[zZ]\s*"/.test(/\sd="([^"]*)"/.exec(t)?.[1] + '"'));
  if (open.length) out.push(fault(50, 'open-path', `${open.length} filled `
    + 'path(s) not closed'));
  const caps = new Set(stroked.map((t) => /stroke-linecap="(\w+)"/
    .exec(t)?.[1] ?? 'butt'));
  if (caps.size > 1) out.push(fault(125, 'mixed-caps', `stroke caps `
    + `${[...caps].join(' and ')} mixed`));
  return out.concat(strayFaults(svg, ds));
}

function strayFaults(svg, ds) {
  const out = [];
  if (/<g\b[^>]*\/>|<g\b[^>]*>\s*<\/g>|<defs\s*\/>|<defs>\s*<\/defs>/
    .test(svg)) out.push(fault(124, 'empty-group', 'an empty group'));
  if (ds.some((d) => !/[a-df-zA-DF-Z]/.test(d.replace(/^\s*[Mm]/, ''))
    && !/[LlHhVvCcSsQqTtAa]/.test(d))) {
    out.push(fault(124, 'stray-point', 'a path that draws nothing'));
  }
  if (/\s(?:width|height|r)="0(?:\.0*)?(?:px)?"/.test(svg)) {
    out.push(fault(124, 'zero-size', 'a shape of zero size'));
  }
  for (const d of ds) {
    const a = straightAnchors(d);
    if (a.some((p, i) => i && p[0] === a[i - 1][0] && p[1] === a[i - 1][1])) {
      out.push(fault(124, 'repeated-anchor', 'two anchors on one point'));
      break;
    }
  }
  return out;
}

/** Item 137: the viewBox hugs the ink (at most 1.5 % of a side wasted
 * on each edge). */
export async function tightFaults(svg, slack = 0.015) {
  const vb = viewBoxOf(svg);
  if (!vb) return [fault(137, 'no-viewbox', 'the svg has no viewBox')];
  const w = 400, h = Math.max(1, Math.round(400 * vb.h / vb.w));
  const box = bboxOf(inkMask(await render(svg, w, h)));
  if (!box) return [fault(137, 'blank', 'the svg draws no ink')];
  const m = { left: box.x0 / w, right: (w - 1 - box.x1) / w,
    top: box.y0 / h, bottom: (h - 1 - box.y1) / h };
  const loose = Object.entries(m).filter(([, v]) => v > slack);
  return loose.length ? [fault(137, 'loose-viewbox', `wasted margin: ${
    loose.map(([k, v]) => `${k} ${(v * 100).toFixed(1)}%`).join(', ')
  }`)] : [];
}

/** Every svg hygiene fault of a master file. */
export async function svgHygieneFaults(svg) {
  return [...bannedContentFaults(svg), ...gridFaults(svg),
    ...structureFaults(svg), ...await tightFaults(svg)];
}
