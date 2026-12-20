// Card gate: layout (LEDGER 4tb; owner items 1, 2, 6, 7, 9, 11, 12, 13,
// 15, 20, 22, 26, 27, 53, 74, 91, 92, ruling 5). Each function reads the
// record one card face makes of itself (Rec, packages/business-kit/src/
// print.ts: lines and boxes in millimetres) and returns faults as
// "ban-<item> <code>: <why>".
const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const PT = 25.4 / 72;
export const MIN_MARGIN_MM = 6;
export const MAX_INK = 0.35;
export const QR_MAX_MM = 14;

const cap = (l) => l.sizePt * 0.72 * PT;

/** The box of a text line: [x0, y0, x1, y1] in mm. */
export function lineBox(l) {
  const [x0, x1] = l.anchor === 'right' ? [l.xMm - l.widthMm, l.xMm]
    : l.anchor === 'centre' ? [l.xMm - l.widthMm / 2, l.xMm + l.widthMm / 2]
      : [l.xMm, l.xMm + l.widthMm];
  return [x0, l.baselineMm - cap(l), x1, l.baselineMm + l.sizePt * 0.28 * PT];
}

const boxBox = (b) => [b.xMm, b.yMm, b.xMm + b.wMm, b.yMm + b.hMm];
const all = (r) => [...r.lines.map((l) => ['line ' + l.role, lineBox(l)]),
  ...r.boxes.filter((b) => b.role !== 'plate').map((b) => [b.role,
    boxBox(b)])];

/** Items 2, 74: nothing (type, logo, QR) closer than 6 mm to the trim. */
export function marginFaults(r) {
  const [w, h] = r.trimMm;
  return all(r).flatMap(([what, [x0, y0, x1, y1]]) => {
    const m = Math.min(x0, y0, w - x1, h - y1);
    return m < MIN_MARGIN_MM - 1e-6 ? [fault(2, 'trim-margin', `${what} is `
      + `${m.toFixed(1)} mm from the trim (6 mm at least)`)] : [];
  });
}

/** Item 1 (ruling 2): marks and text count as ink; a solid ground
 * does not. Coverage by the boxes, text at 60 % of its box. */
export function inkFaults(r) {
  const [w, h] = r.trimMm;
  const lines = r.lines.reduce((a, l) => { const b = lineBox(l);
    return a + (b[2] - b[0]) * (b[3] - b[1]) * 0.6; }, 0);
  const boxes = r.boxes.filter((b) => b.role !== 'plate').reduce((a, b) => a
    + b.wMm * b.hMm * (b.role === 'pattern' ? 1 : 0.55), 0);
  const share = (lines + boxes) / (w * h);
  return share > MAX_INK ? [fault(1, 'ink', `${(share * 100).toFixed(0)}% of `
    + `the card is ink (35% at most)`)] : [];
}

/** Items 6, 7, 9: one alignment system per face: every line on the
 * reading edge (left for LTR, right for RTL), on one axis, with the
 * logo on the same axis. */
export function alignFaults(r) {
  const want = r.dir === 'rtl' ? 'right' : 'left';
  const out = [];
  const anchors = new Set(r.lines.map((l) => l.anchor));
  if (anchors.size > 1) out.push(fault(7, 'mixed-alignment',
    `left, centre and right text on one face: ${[...anchors].join(', ')}`));
  else if (anchors.size && !anchors.has(want)) out.push(fault(6, 'wrong-edge',
    `${r.dir} text is anchored ${[...anchors][0]}, not ${want}`));
  const edge = (b) => (want === 'right' ? b[2] : b[0]);
  const xs = r.lines.map((l) => edge(lineBox(l)));
  const logo = r.boxes.find((b) => b.role === 'logo');
  if (logo) xs.push(edge(boxBox(logo)));
  if (xs.length && Math.max(...xs) - Math.min(...xs) > 0.3) {
    out.push(fault(9, 'no-common-axis', 'the type and the logo do not share '
      + `one edge (they span ${(Math.max(...xs) - Math.min(...xs))
        .toFixed(1)} mm)`));
  }
  return out;
}

/** Item 11: 12 to 18 pt between the name block and the details. */
export function gapFaults(r) {
  const block = r.lines.filter((l) => l.role !== 'detail');
  const det = r.lines.filter((l) => l.role === 'detail');
  if (!block.length || !det.length) return [];
  const last = Math.max(...block.map((l) => l.baselineMm));
  const first = Math.min(...det.map((l) => lineBox(l)[1]));
  const pt = (first - last) / PT;
  return pt < 12 || pt > 18 ? [fault(11, 'name-gap', `${pt.toFixed(1)} pt `
    + 'between the name block and the details (12 to 18)')] : [];
}

/** Items 12, 13, 20, 22: no band, rule, border, ribbon or pattern. */
export function ornamentFaults(r) {
  return r.boxes.filter((b) => ['band', 'rule', 'pattern'].includes(b.role))
    .map((b) => fault(b.role === 'pattern' ? 20 : 12, `no-${b.role}`,
      `a ${b.role} is drawn on the card`));
}

/** Items 3, 16, 17, 85, 90, 96, 97: only name, title and details, and
 * a logo and a QR; no tagline, services, icons, photos or badges. */
export function contentFaults(r) {
  const out = [];
  const names = r.lines.filter((l) => l.role === 'name').length;
  const titles = r.lines.filter((l) => l.role === 'title').length;
  const det = r.lines.filter((l) => l.role === 'detail').length;
  if (r.lines.some((l) => !['name', 'title', 'detail'].includes(l.role))) {
    out.push(fault(17, 'extra-text', 'text that is not a name, title or '
      + 'contact detail (a tagline, services or a badge)'));
  }
  if (r.boxes.some((b) => !['logo', 'qr', 'plate'].includes(b.role))
    && !ornamentFaults(r).length) out.push(fault(96, 'extra-art', 'art that '
    + 'is not the logo or the QR (icons, photos, badges, partner logos)'));
  if (names > 1 || titles > 1) out.push(fault(3, 'crowded', 'more than one '
    + 'name or title on a face'));
  if (det > 4) out.push(fault(3, 'brochure', `${det} detail lines: a card is `
    + 'not a brochure'));
  return out;
}

const SIZE = { name: [9.5, 12.5], ltrDetail: [6.5, 8.5],
  rtlDetail: [7.5, 9.5] };

/** Items 26, 27 and ruling 5: type sizes in points. */
export function sizeFaults(r) {
  const out = [];
  for (const l of r.lines) {
    const [lo, hi] = l.role === 'name' ? SIZE.name : r.dir === 'rtl'
      ? SIZE.rtlDetail : SIZE.ltrDetail;
    if (l.role === 'title' && r.dir === 'ltr') continue;
    if (l.sizePt < lo || l.sizePt > hi) out.push(fault(l.role === 'name'
      ? 27 : 26, 'size', `${l.role} set at ${l.sizePt} pt (${lo} to ${hi})`));
  }
  return out;
}

/** Items 15, 53, 91, 92: the QR at most 14 mm, one colour, tucked in
 * a corner, with no label art ("scan me") beside it. */
export function qrFaults(r) {
  const q = r.boxes.find((b) => b.role === 'qr');
  if (!q) return [];
  const [w, h] = r.trimMm, out = [];
  if (q.wMm > QR_MAX_MM + 1e-6 || q.hMm > QR_MAX_MM + 1e-6) {
    out.push(fault(92, 'qr-size', `${q.wMm.toFixed(1)} mm QR (14 mm at most)`));
  }
  const cx = q.xMm + q.wMm / 2, cy = q.yMm + q.hMm / 2;
  const corner = (cx < w * 0.3 || cx > w * 0.7) && (cy < h * 0.3
    || cy > h * 0.7);
  if (!corner) out.push(fault(15, 'qr-not-in-corner', 'the QR is not '
    + 'anchored in a corner'));
  if (r.lines.some((l) => /scan|\u0627\u0645\u0633\u062d/i.test(l.text))) {
    out.push(fault(53, 'qr-label', 'a label on the QR'));
  }
  if (!q.hex) out.push(fault(91, 'qr-colour', 'the QR has no single ink'));
  return out;
}

/** Every layout fault of one face. */
export const layoutFaults = (r) => [...marginFaults(r), ...inkFaults(r),
  ...alignFaults(r), ...gapFaults(r), ...ornamentFaults(r),
  ...contentFaults(r), ...sizeFaults(r), ...qrFaults(r)];
