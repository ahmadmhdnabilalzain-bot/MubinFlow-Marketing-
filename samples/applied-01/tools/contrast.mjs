// WCAG 2.2 contrast ratios and derived tones for 04-look.md.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export const mix = (a, b, t) => '#' + hex(a).map((v, i) =>
  Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0'))
  .join('').toUpperCase();
if (process.argv[1].endsWith('contrast.mjs')) {
  const C = {cream: '#F5EEE3', black: '#1B1613', orange: '#C8682F',
    green: '#3C6E47'};
  const pairs = [['black', 'cream'], ['cream', 'black'],
    ['black', 'orange'], ['cream', 'orange'], ['orange', 'black'],
    ['orange', 'cream'], ['green', 'cream']];
  for (const [f, b] of pairs) {
    console.log(f, 'on', b, ratio(C[f], C[b]).toFixed(2));
  }
  console.log('sage', mix(C.cream, C.green, 0.5));
  console.log('tan', mix(C.cream, C.orange, 0.6));
  console.log('brown', mix(C.black, C.orange, 0.45));
  console.log('dark', mix(C.black, C.orange, 0.15));
  console.log('night2', mix(C.black, C.orange, 0.08));
  console.log('cream-dark', mix(C.cream, C.black, 0.08));
  console.log('orange-dark', mix(C.orange, C.black, 0.22));
  console.log('black-lift', mix(C.black, C.cream, 0.1));
}
