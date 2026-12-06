import React from 'react';
import { C, H, W } from '../theme';
import { rng } from '../anim';

// One key light, top left at 35 degrees: highlights face it,
// shadows fall right.
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="bagG" x1="0" y1="0" x2="1" y2="0.25">
      <stop offset="0" stopColor={C.orangeHi} />
      <stop offset="0.28" stopColor={C.orange} />
      <stop offset="1" stopColor={C.orangeLo} />
    </linearGradient>
    <linearGradient id="bagV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
      <stop offset="0.5" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.32" />
    </linearGradient>
    <linearGradient id="labelG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={C.creamWarm} />
      <stop offset="1" stopColor={C.creamLo} />
    </linearGradient>
    <radialGradient id="beanG" cx="0.32" cy="0.28" r="0.85">
      <stop offset="0" stopColor="#C89268" />
      <stop offset="0.35" stopColor="#7A4A2C" />
      <stop offset="0.6" stopColor="#4E2F1C" />
      <stop offset="1" stopColor="#1E110A" />
    </radialGradient>
    <radialGradient id="glowG">
      <stop offset="0" stopColor={C.orangeGlow} stopOpacity="0.55" />
      <stop offset="1" stopColor={C.orangeGlow} stopOpacity="0" />
    </radialGradient>
    <filter id="b4">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="b12">
      <feGaussianBlur stdDeviation="12" />
    </filter>
    <filter id="b30">
      <feGaussianBlur stdDeviation="30" />
    </filter>
    <filter id="b60">
      <feGaussianBlur stdDeviation="60" />
    </filter>
  </defs>
);

// Grain 3%, renewed every frame from a seed that takes the frame number.
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({
  frame,
  opacity = 0.05,
}) => (
  <svg
    width={W}
    height={H}
    style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity }}
  >
    <filter id="gr" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.85"
        numOctaves="1"
        seed={(Math.floor(frame / 2) % 97) + 1}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={W} height={H} filter="url(#gr)" />
  </svg>
);

// A soft vignette, 12% darkening at the corners.
export const Vignette: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, ' +
        'rgba(0,0,0,0.14) 100%)',
    }}
  />
);

// Dust motes: seeded, drifting, in front of the hero (depth 1.4).
export const Motes: React.FC<{
  frame: number;
  n?: number;
  seed?: number;
  tone?: string;
}> = ({ frame, n = 8, seed = 7, tone = C.cream }) => {
  const r = rng(seed);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = r() * W;
        const y0 = r() * H;
        const s = 5 + r() * 9;
        const dx = (r() - 0.4) * 0.9;
        const dy = -0.3 - r() * 0.7;
        const x = (x0 + dx * frame + W) % W;
        const y = (y0 + dy * frame + H * 2) % H;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={s}
            fill={tone}
            opacity={0.16 + r() * 0.16}
            filter="url(#b4)"
          />
        );
      })}
    </svg>
  );
};

// Darkest tone graded over the bottom 22% so platform text holds contrast.
export const BottomScrim: React.FC<{ strength?: number }> = ({
  strength = 0.34,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 460,
      background: `linear-gradient(to top, rgba(27,22,19,${
        strength
      }), rgba(27,22,19,0))`,
    }}
  />
);

export const Scene: React.FC<{ push?: number; children: React.ReactNode }> = ({
  push = 1,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      transform: `scale(${push})`,
      transformOrigin: '50% 46%',
    }}
  >
    {children}
  </div>
);
