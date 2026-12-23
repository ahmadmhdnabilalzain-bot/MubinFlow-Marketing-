// Card gate: the two faces together (LEDGER 4tb; owner items 8, 56, 60,
// 62, 68, 69, 76, 87, ruling 4). The default card is English on one
// face and Arabic on the other, mirrored grids, equal margins, the
// Arabic never smaller, the same colours on both.
import { lineBox } from './card-ban-layout.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const edgeMargin = (r) => {
  const w = r.trimMm[0];
  const xs = [...r.lines.map(lineBox), ...r.boxes.filter((b) => b.role
    === 'logo').map((b) => [b.xMm, 0, b.xMm + b.wMm, 0])];
  return r.dir === 'rtl' ? w - Math.max(...xs.map((b) => b[2]))
    : Math.min(...xs.map((b) => b[0]));
};
const sizeOf = (r, role) => Math.max(0, ...r.lines.filter((l) => l.role
  === role).map((l) => l.sizePt));

/** Items 56, 62, 69, 60, 68, 8, 87, 76 over a front and a back. */
export function pairFaults(front, back) {
  const out = [];
  const en = front.dir === 'ltr' ? front : back;
  const ar = front.dir === 'ltr' ? back : front;
  if (front.dir === back.dir) {
    return [fault(56, 'one-language', 'both faces run the same direction: '
      + 'English on one face, Arabic on the other')];
  }
  if (Math.abs(edgeMargin(en) - edgeMargin(ar)) > 0.3) out.push(fault(69,
    'unequal-margins', `${edgeMargin(en).toFixed(1)} mm on the English `
    + `face, ${edgeMargin(ar).toFixed(1)} mm on the Arabic`));
  const dx = (a, b) => Math.abs((a?.xMm ?? 0) - (en.trimMm[0]
    - (b?.xMm ?? 0)));
  const first = (r) => r.lines.find((l) => l.role === 'name');
  if (dx(first(en), first(ar)) > 0.3) out.push(fault(62, 'not-mirrored',
    'the Arabic grid is not the English grid mirrored'));
  if (sizeOf(ar, 'name') < sizeOf(en, 'name') - 1e-6) out.push(fault(60,
    'arabic-smaller', 'the Arabic name is set smaller than the English'));
  if (sizeOf(ar, 'detail') < sizeOf(en, 'detail') - 1e-6) out.push(fault(60,
    'arabic-details', 'the Arabic details are set smaller than the English'));
  const logo = (r) => r.boxes.find((b) => b.role === 'logo');
  if (logo(ar) && logo(en) && logo(ar).hMm < logo(en).hMm * 0.95) {
    out.push(fault(68, 'arabic-logo', 'the Arabic logo is smaller than the '
      + 'English'));
  }
  const same = logo(ar) && logo(en) && ['xMm', 'yMm', 'wMm', 'hMm'].every(
    (k) => Math.abs(logo(ar)[k] - logo(en)[k]) < 0.05);
  if (same) out.push(fault(8, 'same-logo', 'the same logo at the same size '
    + 'and place on both faces'));
  const hexes = new Set([front, back].flatMap((r) => [r.ground, ...r.lines
    .map((l) => l.hex)]).map((h) => h.toLowerCase()));
  if (hexes.size > 2) out.push(fault(87, 'colours-differ', `${hexes.size} `
    + `colours across the two faces (${[...hexes].join(' ')})`));
  for (const h of Object.keys(front.cmyk ?? {})) {
    const b = back.cmyk?.[h];
    if (b && b.join() !== front.cmyk[h].join()) out.push(fault(87,
      'cmyk-differs', `${h} has two CMYK values`));
  }
  return out;
}
