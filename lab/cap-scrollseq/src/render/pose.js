// The whole film as one pure function: t in 0..1 -> pose numbers.
// Rendering, previews and the beat timings all read these keyframes.
const ss = (x) => x * x * (3 - 2 * x);
const clamp = (x) => Math.min(1, Math.max(0, x));
// Progress of a phase that runs from a to b, eased.
export const phase = (t, a, b) => ss(clamp((t - a) / (b - a)));
const mix = (a, b, k) => a + (b - a) * k;

// Phase map (fractions of the film): turn, open, rise, explode.
export const PHASES = {
  turn: [0, 0.3], open: [0.22, 0.5], rise: [0.46, 0.72],
  explode: [0.7, 0.95],
};

export function pose(t) {
  const p = (name) => phase(t, ...PHASES[name]);
  const turn = p('turn'), open = p('open');
  const rise = p('rise'), ex = p('explode');
  return {
    lid: open * 1.85,                    // radians about the hinge
    rise: rise,                          // pods leave the wells
    spread: rise,                        // pods drift apart
    explode: ex,                         // shell splits, core shows
    cam: {
      az: mix(-0.9, 0.35, turn) + mix(0, -0.25, ex),
      el: mix(0.2, 0.42, open) + mix(0, 0.28, ex),
      dist: mix(8.6, 8.4, open) + mix(0, 3.4, ex),
      aimY: mix(0.62, 1.15, open) + mix(0, 0.65, ex),
    },
  };
}
