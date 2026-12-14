// Derive a small brand kit from a name, a sector and a style.
// Pure functions: easy to test and to debug from the console.

export const SECTORS = {
  cafe: { sub: 'Specialty coffee and fresh pastry, baked daily.',
    label: 'Café', head: 'Fresh roast, every morning.',
    offer: 'Flat white + pastry, AED 18', cta: 'View the menu',
    post: 'Fresh roast, fresh start. Join us today.',
    tags: ['#coffee', '#dubai', '#specialty'], btn: 'Order ahead',
    ui: ['Today\'s menu', [['Flat white', 'AED 14'],
      ['Cardamom latte', 'AED 16'], ['Almond croissant', 'AED 12'],
      ['Cold brew', 'AED 15']]] },
  clinic: { sub: 'Family care with same-week appointments.',
    label: 'Clinic', head: 'Care that fits your week.',
    offer: 'Same-week appointments', cta: 'Book a visit',
    post: 'Same-week appointments are now open.',
    tags: ['#wellbeing', '#abudhabi', '#care'], btn: 'Confirm slot',
    ui: ['Book an appointment', [['Today, 16:30', 'Dr. Hana'],
      ['Tomorrow, 09:30', 'Dr. Omar'], ['Wed, 11:00', 'Dr. Hana'],
      ['Thu, 14:00', 'Dr. Layla']]] },
  property: { sub: 'Verified listings, with viewings you can book.',
    label: 'Property', head: 'Find the place that fits.',
    offer: 'Viewings this week', cta: 'See listings',
    post: 'New listings this week. Viewings by appointment.',
    tags: ['#property', '#uae', '#newlistings'], btn: 'Book a viewing',
    ui: ['Marina view, 2 bed', [['Size', '1,120 sq ft'],
      ['Bedrooms', '2'], ['Service charge', 'AED 14 / sq ft'],
      ['Price', 'AED 1.85M']]] },
  fitness: { sub: 'Strength, spin and mobility classes, six days a week.',
    label: 'Fitness', head: 'Train hard. Recover well.',
    offer: 'First week free', cta: 'Start free week',
    post: 'Doors open at 6am. Bring a friend, train free.',
    tags: ['#fitness', '#sharjah', '#training'], btn: 'Reserve a spot',
    ui: ['This week\'s classes', [['Mon 06:00 Strength', '6 spots'],
      ['Tue 18:30 Spin', '2 spots'], ['Thu 07:00 Mobility', '9 spots'],
      ['Sat 09:00 Boxing', '4 spots']]] },
};

export const STYLES = {
  warm: { label: 'Warm', sat: 62, light: 50, radius: 18, weight: 700,
    font: '"Iowan Old Style", Georgia, "Noto Serif", serif', shift: 0 },
  bold: { label: 'Bold', sat: 88, light: 50, radius: 6, weight: 900,
    font: 'ui-sans-serif, system-ui, "Segoe UI", sans-serif', shift: 4 },
  calm: { label: 'Calm', sat: 42, light: 44, radius: 26, weight: 600,
    font: 'ui-rounded, "Segoe UI", system-ui, sans-serif', shift: 7 },
};

/** FNV-1a 32-bit hash. Same name, same colours, always. */
export function hash(text) {
  let h = 2166136261;
  for (const ch of text.trim().toLowerCase()) {
    h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  }
  return h;
}

function hsl(h, s, l) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c);
  };
  return [f(0), f(8), f(4)];
}
const hex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0'))
  .join('')}`;

function luminance([r, g, b]) {
  const c = [r, g, b].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pick whichever of near-black / white reads better on `bg`. */
function inkFor(bg) {
  const dark = [14, 18, 28];
  const light = [255, 255, 255];
  return contrast(bg, dark) >= contrast(bg, light) ? dark : light;
}

export function monogram(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = (w) => Array.from(w)[0] || '';
  return (words.length > 1 ? first(words[0]) + first(words[1])
    : Array.from(words[0] || '·').slice(0, 2).join('')).toUpperCase();
}

/** Fixed brand-safe hue ramp: ember to teal. Nothing in 200 to 300, so
 * no name can ever land on purple-blue. */
export const RAMP = [8, 20, 32, 44, 58, 84, 140, 164, 178];

export function brandKit(name, sector, style) {
  const st = STYLES[style];
  const i = (hash(name || 'demo') + st.shift) % RAMP.length;
  const hue = RAMP[i];
  const main = hsl(hue, st.sat, st.light);
  const deep = hsl(hue, Math.min(st.sat, 55), 14);
  const soft = hsl(hue, st.sat * 0.6, 92);
  const pop = hsl(RAMP[(i + 4) % RAMP.length],
    Math.min(95, st.sat + 15), 56);
  return { hue, st, sector: SECTORS[sector],
    main: hex(main), deep: hex(deep), soft: hex(soft), pop: hex(pop),
    onMain: hex(inkFor(main)), onDeep: hex(inkFor(deep)),
    onSoft: hex(inkFor(soft)), onPop: hex(inkFor(pop)),
    ratio: contrast(main, inkFor(main)) };
}

export const handle = (name) => `@${(name || 'yourbrand').trim()
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') || 'yourbrand'}`;
