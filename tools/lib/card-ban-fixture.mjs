// A clean business card (English front, Arabic back) as the records
// the card gates read (LEDGER 4tb). Tests copy it and plant one fault.
const INK = '#3a2f14', PAPER = '#f8edd3';
const AR = (s) => s.replace(/\\u([0-9a-f]{4})/g, (_, h) =>
  String.fromCharCode(parseInt(h, 16)));
const line = (role, text, sizePt, baselineMm, xMm, anchor, hex, w) => ({
  role, text, sizePt, anchor, xMm, baselineMm, widthMm: w, hex,
  font: role === 'detail' ? 'body' : 'heading', tracking: 0,
  underline: false });
const cmyk = { [INK]: [0, 20, 66, 77], [PAPER]: [0, 4, 15, 3] };
const trimMm = [85, 55];

export const frontRec = () => ({ face: 'front', dir: 'ltr', lang: 'en',
  trimMm, ground: INK, cmyk: { ...cmyk }, vector: true, alpha: false,
  lines: [line('name', 'Salma Al Mansoori', 12, 25, 7, 'left', PAPER, 38),
    line('title', 'Owner', 7.5, 30.5, 7, 'left', PAPER, 10),
    line('detail', '+971 50 123 4567', 7, 38, 7, 'left', PAPER, 24),
    line('detail', 'salma@brand.ae', 7, 41.2, 7, 'left', PAPER, 22),
    line('detail', 'brand.ae', 7, 44.4, 7, 'left', PAPER, 13)],
  boxes: [{ role: 'logo', xMm: 7, yMm: 7, wMm: 30, hMm: 9 }] });

export const backRec = () => ({ face: 'back', dir: 'rtl', lang: 'ar',
  trimMm, ground: PAPER, cmyk: { ...cmyk }, vector: true, alpha: false,
  lines: [line('name', AR('\\u0633\\u0644\\u0645\\u0649 \\u0627\\u0644'
    + '\\u0645\\u0646\\u0635\\u0648\\u0631\\u064a'), 12, 25, 78, 'right',
  INK, 30),
  line('title', AR('\\u0627\\u0644\\u0645\\u0627\\u0644\\u0643\\u0629'), 8,
    30.5, 78, 'right', INK, 9),
  line('detail', '+971 50 123 4567', 7.5, 38, 78, 'right', INK, 26),
  line('detail', 'salma@brand.ae', 7.5, 41.4, 78, 'right', INK, 24),
  line('detail', 'brand.ae', 7.5, 44.8, 78, 'right', INK, 14)],
  boxes: [{ role: 'logo', xMm: 48, yMm: 7, wMm: 30, hMm: 9 },
    { role: 'qr', xMm: 7, yMm: 34, wMm: 14, hMm: 14, hex: INK }] });

export const cleanCard = () => ({ front: frontRec(), back: backRec() });
export { INK, PAPER };

// A clean digital card page and email signature (English and Arabic) as
// the records the screen gates read (ruling 1). Tests copy and plant.
const sl = (role, text, o = {}) => ({ role, text, sizePx: 15, weight: 600,
  hex: INK, tracking: 0, underline: false, island: false, ...o });
const surf = (lang, surface, o) => ({ surface, lang,
  dir: lang === 'ar' ? 'rtl' : 'ltr', htmlDir: lang === 'ar' ? 'rtl' : 'ltr',
  htmlLang: lang, insetPx: surface === 'digital' ? 20 : 0, ...o });
const detailsOf = (lang) => [sl('detail', '+971 50 123 4567', { kind:
  'phone', island: true }), sl('detail', 'salma@brand.ae', { kind: 'email',
  island: true }), sl('detail', 'brand.ae', { kind: 'web', island: true })];
const names = { en: ['Salma Al Mansoori', 'Owner'], ar: [AR('\\u0633\\u0644'
  + '\\u0645\\u0649'), AR('\\u0627\\u0644\\u0645\\u0627\\u0644\\u0643'
  + '\\u0629')] };

export const digitalRec = (lang = 'en') => surf(lang, 'digital', {
  lines: [sl('name', names[lang][0], { sizePx: 44, weight: 700 }),
    sl('title', names[lang][1], { weight: 500 }), sl('org', 'Brand', {
      weight: 700 }), sl('tagline', 'Coffee made slowly.', { weight: 400 }),
    ...detailsOf(lang), sl('label', 'Scan to save', { kind: 'qr',
      weight: 400 })],
  boxes: [{ role: 'logo', wPx: 120, hPx: 30 }, { role: 'qr', wPx: 200,
    hPx: 200, hex: INK, bg: '#FFFFFF', ecc: 'M' }],
  pairs: [[INK, PAPER], ['#566421', PAPER]],
  hexes: [INK, PAPER, '#566421', '#FFFFFF'] });

export const sigRec = (lang = 'en') => surf(lang, 'signature', {
  ground: '#FFFFFF',
  lines: [sl('name', names[lang][0], { sizePx: 17, weight: 700 }),
    sl('title', names[lang][1], { sizePx: 12, weight: 400 }),
    sl('org', 'Brand', { sizePx: 12, weight: 700 }),
    ...detailsOf(lang).map((l) => ({ ...l, sizePx: 12, weight: 400 }))],
  boxes: [{ role: 'logo', wPx: 120, hPx: 30 }],
  pairs: [[INK, '#FFFFFF'], ['#566421', '#FFFFFF']],
  hexes: [INK, '#566421'] });

export const cleanSurfaces = () => ({
  digital: [[digitalRec('en'), digitalRec('ar')]],
  signature: [[sigRec('en'), sigRec('ar')]] });
