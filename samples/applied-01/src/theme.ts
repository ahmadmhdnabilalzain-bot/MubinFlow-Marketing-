import {Easing, interpolate, interpolateColors} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TOTAL = 450;
export const SAFE = {x0: 65, x1: 1015, y0: 269, y1: 1248};
export const C = {
  cream: '#F5EEE3', black: '#1B1613', orange: '#C8682F',
  sage: '#99AE95', tan: '#DA9E77', brown: '#693B20', dark: '#352217',
  night: '#291D15', lift: '#312C28', orangeDark: '#A25629',
};
// Shot boundaries in frames: every cut falls on a beat (15 frames).
export const SHOT = {
  s1: [0, 60], s2: [60, 150], s3: [150, 195],
  s4: [195, 270], s5: [270, 360], s6: [360, 450],
} as const;

export const easeOut = Easing.bezier(0, 0, 0.2, 1);
export const easeInOut = Easing.bezier(0.4, 0, 0.2, 1);
export const linear = (t: number) => t;

export const prog = (
  f: number, a: number, b: number, ease: (t: number) => number = easeOut,
) => interpolate(f, [a, b], [0, 1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease,
});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const col = (t: number, stops: string[]) => interpolateColors(
  t, stops.map((_, i) => i / (stops.length - 1)), stops);

// Small deterministic hash so renders repeat exactly.
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
