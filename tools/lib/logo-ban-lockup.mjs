// Logo gate: lockups (LEDGER 4ta; owner items 105, 108, 109, 115, 142,
// 41, 89). A bilingual brand ships horizontal and stacked lockups in
// English and Arabic and a standalone icon; the app icon is the mark
// alone at 60 to 70 % of the canvas; the stacked lockup fits a square
// avatar; the Arabic wordmark is never lighter than the English.
import { area, bboxOf, inkMask, render, viewBoxOf } from
  './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const LOCKUP_FILES = ['logo-horizontal-en.svg',
  'logo-horizontal-ar.svg', 'logo-stacked-en.svg', 'logo-stacked-ar.svg',
  'mark-only.svg', 'app-icon.svg', 'wordmark-en.svg', 'wordmark-ar.svg'];

/** Item 105: every lockup is there. A client who did not choose Arabic
 * gets no Arabic file (5bf), so none is asked of their kit. */
export function lockupSetFaults(files, langs) {
  const owed = (f) => !/-ar\.svg$/.test(f) || !langs
    || langs.includes('ar');
  return LOCKUP_FILES.filter((f) => owed(f) && !files[f]).map((f) => fault(105,
    'missing', `${f} is not in the kit`));
}

/** Item 115: a stacked lockup is near square (0.75 to 1.25 wide over
 * tall) so a square avatar does not crop it. */
export function stackedFaults(files) {
  const out = [];
  for (const f of ['logo-stacked-en.svg', 'logo-stacked-ar.svg']) {
    const vb = files[f] && viewBoxOf(files[f]);
    if (!vb) continue;
    const r = vb.w / vb.h;
    if (r < 0.75 || r > 1.25) out.push(fault(115, 'not-square', `${f} is `
      + `${r.toFixed(2)}:1; a social avatar needs 0.75 to 1.25`));
  }
  return out;
}

/** Items 108, 109: the app icon holds the mark alone, no wordmark,
 * filling 60 to 70 % of the canvas. */
export async function appIconFaults(svg) {
  if (!svg) return [];
  const out = [];
  if (/<text\b/.test(svg)) out.push(fault(108, 'wordmark-in-icon',
    'the app icon carries live text'));
  const vb = viewBoxOf(svg);
  if (!vb) return [fault(109, 'no-viewbox', 'the app icon has no viewBox')];
  const w = 400, h = Math.round(400 * vb.h / vb.w);
  const b = bboxOf(inkMask(await render(svg, w, h)));
  if (!b) return [fault(109, 'blank', 'the app icon draws nothing')];
  const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
  if (Math.max(bw / bh, bh / bw) > 1.6) out.push(fault(108,
    'wide-inside-icon', 'the ink is not a compact mark (a wordmark in?)'));
  const fill = Math.max(bw / w, bh / h);
  if (fill < 0.6 || fill > 0.7) out.push(fault(109, 'padding', `the mark `
    + `fills ${(fill * 100).toFixed(0)}% of the icon (60 to 70 wanted)`));
  return out;
}

/** Presence of a wordmark: the height of its ink and the mean height
 * of ink per column (so a short word is not judged by its length). */
async function presence(svg, vb) {
  const m = inkMask(await render(svg, Math.round(vb.w * 4),
    Math.round(vb.h * 4)));
  const b = bboxOf(m);
  return b ? { h: b.y1 - b.y0 + 1, mean: area(m) / (b.x1 - b.x0 + 1) }
    : { h: 0, mean: 0 };
}

/** Item 142 (and 89): the two wordmarks share one line box; the
 * Arabic ink is at least 95 % of the English in height and at least
 * 70 % in mean ink per column (a short Arabic word with tall, thin
 * joins carries less ink per column; calibrated on Noto Sans Bold
 * against Noto Sans Arabic Bold, where the matched pair reads 76 %). */
export async function presenceFaults(en, ar) {
  if (!en || !ar) return [];
  const [a, b] = [viewBoxOf(en), viewBoxOf(ar)];
  if (!a || !b) return [fault(142, 'no-viewbox', 'a wordmark has no viewBox')];
  if (Math.abs(a.h - b.h) > 0.01 * a.h) return [fault(89, 'line-height',
    'the two wordmarks are not cut to one line box height')];
  const [pe, pa] = [await presence(en, a), await presence(ar, b)];
  const out = [];
  if (pa.h < 0.95 * pe.h) out.push(fault(142, 'arabic-shorter', `the Arabic `
    + `ink is ${(pa.h / pe.h * 100).toFixed(0)}% of the English height`));
  if (pa.mean < 0.7 * pe.mean) out.push(fault(142, 'arabic-lighter',
    `the Arabic carries ${(pa.mean / pe.mean * 100).toFixed(0)}% of the `
    + 'English ink per column'));
  return out;
}

/** Every lockup fault of a kit's files. */
export async function lockupFaults(files, langs) {
  return [...lockupSetFaults(files, langs), ...stackedFaults(files),
    ...await appIconFaults(files['app-icon.svg']),
    ...await presenceFaults(files['wordmark-en.svg'],
      files['wordmark-ar.svg'])];
}
