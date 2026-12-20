// Logo checks a senior runs by hand: which form of a responsive family
// fits a width, contrast of a variant on its ground, the adaptive-icon
// safe zone, and the arithmetic of an estimate. Pure functions; CLI at
// the end.
const FORMS = [
  { name: 'optical-small', max: 32 },
  { name: 'symbol', max: 64 },
  { name: 'compact', max: 119 },
  { name: 'stacked', max: 239 },
  { name: 'primary', max: Infinity },
];

export function ladder(widthPx, opts = {}) {
  if (!(widthPx > 0)) throw new Error('width must be positive');
  const sq = opts.square === true;
  const hit = FORMS.find((f) => widthPx <= f.max);
  let form = hit.name;
  if (sq && widthPx >= 120) form = 'stacked';
  return { widthPx, form, square: sq };
}

function lin(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function lum(hex) {
  const h = String(hex).replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`bad colour ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function contrast(fg, bg) {
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  const ratio = Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
  return { ratio, passes3: ratio >= 3, passes45: ratio >= 4.5 };
}

export function safezone(logoDp) {
  if (!(logoDp > 0)) throw new Error('size must be positive');
  const inside = logoDp <= 66;
  return { logoDp, layerDp: 108, inside, tooSmall: logoDp < 48,
    clipped: !inside };
}

export function fee({ hours, rate, expenses = 0, vat = 0, deposit = 0 }) {
  if (!(hours > 0) || !(rate > 0)) throw new Error('hours and rate > 0');
  const net = Math.round((hours * rate + expenses) * 100) / 100;
  const tax = Math.round(net * vat * 100) / 100;
  const gross = Math.round((net + tax) * 100) / 100;
  return { net, vat: tax, gross,
    deposit: Math.round(gross * deposit * 100) / 100 };
}

export function run(argv) {
  const [cmd, ...a] = argv;
  if (cmd === 'ladder') {
    return ladder(Number(a[0]), { square: a.includes('--square') });
  }
  if (cmd === 'contrast') return contrast(a[0], a[1]);
  if (cmd === 'safezone') return safezone(Number(a[0]));
  if (cmd === 'fee') {
    return fee({ hours: Number(a[0]), rate: Number(a[1]),
      expenses: Number(a[2] || 0) });
  }
  throw new Error('commands: ladder, contrast, safezone, fee');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { console.log(JSON.stringify(run(process.argv.slice(2)))); }
  catch (e) { console.error(e.message); process.exit(1); }
}
