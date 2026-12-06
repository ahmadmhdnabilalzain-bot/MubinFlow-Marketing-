import React from 'react';
import { rng } from '../anim';

// One coffee bean: lit from the top left, crease along the long axis.
export const Bean: React.FC<{
  x: number;
  y: number;
  s: number;
  rot: number;
  blur?: string;
  shadow?: boolean;
}> = ({ x, y, s, rot, blur, shadow = true }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    filter={blur ? `url(#${blur})` : undefined}
  >
    {shadow && (
      <ellipse
        cx="6"
        cy="14"
        rx="30"
        ry="9"
        fill="#000"
        opacity="0.4"
        filter="url(#b4)"
      />
    )}
    <ellipse cx="0" cy="0" rx="30" ry="21" fill="url(#beanG)" />
    <path
      d="M-26 -2 Q-8 -12 6 0 Q18 10 26 3"
      stroke="#0E0805"
      strokeWidth="3.4"
      fill="none"
      strokeLinecap="round"
    />
    <path
      d="M-20 -10 Q-4 -18 12 -12"
      stroke="#fff"
      strokeOpacity="0.2"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

// A seeded mound of beans between two x limits, resting on a floor line.
export const Heap: React.FC<{
  x0: number;
  x1: number;
  floorY: number;
  height: number;
  n: number;
  seed: number;
  sMin?: number;
  sMax?: number;
}> = ({ x0, x1, floorY, height, n, seed, sMin = 0.9, sMax = 1.5 }) => {
  const r = rng(seed);
  const items = Array.from({ length: n }, () => {
    const u = r();
    const x = x0 + u * (x1 - x0);
    const dome = Math.sin(Math.PI * u) ** 0.8;
    const y = floorY - r() * height * dome + r() * 26;
    return { x, y, s: sMin + r() * (sMax - sMin), rot: r() * 180 - 90 };
  }).sort((a, b) => a.y - b.y);
  return (
    <g>
      {items.map((b, i) => (
        <Bean key={i} x={b.x} y={b.y} s={b.s} rot={b.rot} />
      ))}
    </g>
  );
};

// Beans falling into a heap: deterministic gravity, one soft landing.
export const Fall: React.FC<{
  f: number;
  start: number;
  n: number;
  seed: number;
  x0: number;
  x1: number;
  floorY: number;
}> = ({ f, start, n, seed, x0, x1, floorY }) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + r() * (x1 - x0);
        const t0 = start + Math.floor(r() * 14);
        const land = floorY - r() * 120;
        const rot = r() * 180;
        const t = Math.max(0, f - t0);
        const y = Math.min(land, -80 + 0.9 * t * t);
        if (f < t0) return null;
        return (
          <Bean
            key={i}
            x={x}
            y={y}
            s={1.1 + r() * 0.6}
            rot={rot + t * 9 * (y < land ? 1 : 0)}
          />
        );
      })}
    </g>
  );
};
