// A look is a set of shader uniforms. Add one by adding a row.
// lo/hi: levels (0..1). gamma: mid tone. mix: how far to the ramp.
// dot: halftone cell in CSS px (0 = off). grain: noise amount.
// reg: plate mis-registration in CSS px (riso).
export const LOOKS = {
  duotone: { lo: 0.03, hi: 0.97, gamma: 0.95, ramp: 'inkpaper',
    dot: 0, grain: 0.03, reg: 0 },
  accent: { lo: 0.03, hi: 0.97, gamma: 1.1, ramp: 'inkaccent',
    dot: 0, grain: 0.03, reg: 0 },
  riso: { lo: 0.04, hi: 0.96, gamma: 1.05, ramp: 'inkpaper',
    dot: 0, grain: 0.03, reg: 2.5 },
  halftone: { lo: 0.03, hi: 0.97, gamma: 1.0, ramp: 'inkpaper',
    dot: 6, grain: 0.03, reg: 0 },
};
