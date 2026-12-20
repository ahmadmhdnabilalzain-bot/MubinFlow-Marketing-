// One planted fault for each item a screen gate binds (ruling 1): an
// edit to the English record `e` or the Arabic `a` of one person that
// the gate must report. Shared by the tests (on the clean fixture) and
// the live run (on the records the real generator made).
import { surfaceBansGate } from './card-bans.mjs';

const detail = (r, kind) => r.lines.find((l) => l.kind === kind);

export const SHARED = {
  33: (e) => { e.lines[1].text = 'MANAGING PARTNER'; },
  34: (e) => { detail(e, 'email').text = 'Salma@Brand.ae'; },
  35: (e) => { detail(e, 'web').underline = true; },
  36: (e) => { detail(e, 'email').text = 'Email: salma@brand.ae'; },
  37: (e) => { detail(e, 'phone').text = '+971 50 123 4567 | office'; },
  41: (e) => { detail(e, 'phone').text = '+971501234567'; },
  42: (e) => e.lines.push({ ...detail(e, 'phone'), text: '+971 4 123 4567' }),
  43: (e) => e.lines.push({ ...detail(e, 'web'), kind: 'address', text:
    'Unit 4, Example Street' }),
  44: (e) => { e.lines[1].text = 'Founder / CEO / Strategist'; },
  49: (e) => { detail(e, 'email').text = 'salma@gmail.com'; },
  50: (e) => { detail(e, 'web').text = 'brand.ae/en/contact?ref=c'; },
  51: (e) => { detail(e, 'web').text = 'https://brand.ae'; },
  52: (e) => e.pairs.push(['#7a6a55', '#f8edd3']),
  55: (e) => { detail(e, 'phone').text = '+971 50 000 0000'; },
  58: (e, a) => { a.lines[0].tracking = 0.1; },
  62: (e, a) => { a.htmlDir = 'ltr'; },
  63: (e, a) => { detail(a, 'phone').island = false; },
  71: (e) => { detail(e, 'web').text = '1446 AH'; },
  72: (e, a) => { detail(a, 'web').text = 'brand.ae \u0645\u0648'; },
  80: (e) => e.hexes.push('#0000FF'),
  93: (e) => e.hexes.push('#000000'),
};
SHARED[79] = SHARED[52];
SHARED[88] = SHARED[52];

export const ONLY = {
  digital: {
    2: (e) => { e.insetPx = 16; },
    53: (e) => { e.lines.at(-1).text = 'Scan Me!'; },
    91: (e) => { delete e.boxes.find((b) => b.role === 'qr').hex; },
  },
  signature: {
    3: (e) => e.lines.push(...['a.ae', 'b.ae'].map((text) => ({
      ...detail(e, 'web'), text }))),
    12: (e) => e.boxes.push({ role: 'rule', wPx: 3, hPx: 60 }),
    13: (e) => e.boxes.push({ role: 'border', wPx: 600, hPx: 90 }),
    16: (e) => e.boxes.push({ role: 'icons', wPx: 100, hPx: 16 }),
    17: (e) => e.lines.push({ ...e.lines[1], role: 'tagline' }),
    22: (e) => e.boxes.push(...[1, 2, 3].map(() => ({ role: 'rule', wPx: 1,
      hPx: 60 }))),
    29: (e) => { e.lines[1].weight = 300; },
    76: (e) => e.hexes.push('#c0392b'),
    96: (e) => e.boxes.push({ role: 'photo', wPx: 60, hPx: 60 }),
    97: (e) => e.boxes.push({ role: 'badge', wPx: 40, hPx: 40 }),
  },
};

export const PAIRS = {
  60: (e, a) => { a.lines[0].sizePx = 10; },
  68: (e, a) => { a.boxes.find((b) => b.role === 'logo').hPx = 1; },
  69: (e, a) => { a.insetPx += 4; },
  87: (e, a) => a.hexes.push('#c0392b'),
};

/** The plant for item `n` on `key`, or undefined. */
export const plantFor = (key, n) => SHARED[n] ?? ONLY[key][n];

/** Plants item `n` in a copy of person `i` and reports whether the gate
 * names it (items 79 and 88 are reported as 52, as in print). */
export function plantFires(key, recs, n, { pair = false, store = false,
  i = 0 } = {}) {
  const c = structuredClone(recs);
  const [e, a] = c[key][i];
  (pair ? PAIRS[n] : plantFor(key, n))(e, a);
  const want = n === 79 || n === 88 ? 52 : n;
  return surfaceBansGate(c, store).faults.some((f) => f.includes(
    `ban-${want} `));
}
