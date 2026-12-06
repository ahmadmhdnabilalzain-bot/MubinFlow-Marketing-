// Brand values from the guidelines; derived tones keep hue within 8 deg.
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TOTAL = 450;

export const C = {
  orange: '#C8682F',
  orangeLo: '#9C4A1E',
  orangeHi: '#E5935A',
  orangeGlow: '#F2B58A',
  black: '#1B1613',
  black2: '#2A2420',
  black3: '#3A312B',
  cream: '#F5EEE3',
  creamLo: '#D9CDBB',
  creamWarm: '#F9E6CF',
  floor: '#3A2A20',
  floorLo: '#21170F',
  white: '#FFFFFF',
};

// Safe zone from the platform margins: 14% top, 35% bottom, 6% sides.
export const ZONE = { x0: 65, x1: 1015, y0: 269, y1: 1248 };

// Scene boundaries in frames (120 bpm: a beat is 15 frames).
export const SC = {
  s1: [0, 75],
  s2: [75, 150],
  s3: [150, 225],
  s4: [225, 315],
  s5: [315, 450],
} as const;

// Type sizes in px (share of the 1920 px height in the comment).
export const T = {
  hook: 136, // 7.1%
  numeral: 268, // 14.0%
  action: 88, // 4.6%
  hero: 110, // 5.7%
  dayLabel: 96, // 5.0%
  support: 65, // 3.4%
  pill: 56, // 2.9%
  wordmark: 72, // 3.8%
  terms: 44, // 2.3%, the floor
};

// Measured by tools/type-ratio.mjs: Arabic body ink over Latin body ink.
export const AR_RATIO = 1.1;
