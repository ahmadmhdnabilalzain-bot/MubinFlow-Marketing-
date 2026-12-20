// node contrast.mjs : WCAG contrast of the three text steps over the dark
// surfaces the app uses (void, glass over void, lightest glass highlight).
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92
  : ((c + .055) / 1.055) ** 2.4; };
const L = (rgb) => .2126 * lin(rgb[0]) + .7152 * lin(rgb[1])
  + .0722 * lin(rgb[2]);
const mix = (a, b, t) => a.map((v, i) => v * t + b[i] * (1 - t));
const paper = hex('#F4F6F8');
const surfaces = { void: hex('#08080A'),
  'glass (ink 46% over void)': mix(hex('#232B36'), hex('#08080A'), .46),
  'glass, top light': mix(mix(hex('#AEB7C4'), hex('#232B36'), .16),
    hex('#08080A'), .5) };
const steps = { 'primary 95%': .95, 'label 72%': .72, 'meta 58%': .58 };
let fail = 0;
for (const [sn, s] of Object.entries(surfaces)) {
  for (const [tn, a] of Object.entries(steps)) {
    const fg = mix(paper, s, a);
    const r = (L(fg) + .05 > L(s) + .05 ? (L(fg) + .05) / (L(s) + .05)
      : (L(s) + .05) / (L(fg) + .05));
    const ok = r >= 4.5;
    if (!ok) fail++;
    console.log(`${sn.padEnd(28)} ${tn.padEnd(12)} ${r.toFixed(2)} `
      + (ok ? 'AA' : 'FAIL'));
  }
}
console.log(fail ? `${fail} below 4.5` : 'all text steps pass AA (4.5:1)');
process.exit(fail ? 1 : 0);
