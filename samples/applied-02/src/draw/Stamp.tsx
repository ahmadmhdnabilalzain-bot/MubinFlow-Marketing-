import React from 'react';
import { ARABIC, LATIN } from '../fonts';

// The roast-date stamp ring: an R in a ring with five day dots.
// `lit` is how many dots are on (fractional values fade the next one).
export const Stamp: React.FC<{
  cx: number;
  cy: number;
  r: number;
  lit: number;
  ink: string;
  paper?: string;
  small?: boolean;
  spin?: number;
  glyph?: string;
  glyphSize?: number;
}> = ({
  cx,
  cy,
  r,
  lit,
  ink,
  paper,
  small,
  spin = 0,
  glyph = 'R',
  glyphSize,
}) => {
  const dots = [0, 1, 2, 3, 4].map((i) => {
    const a = ((-90 + i * 72 + spin) * Math.PI) / 180;
    const on = Math.max(0, Math.min(1, lit - i));
    return {
      x: cx + Math.cos(a) * r * 0.74,
      y: cy + Math.sin(a) * r * 0.74,
      on,
    };
  });
  const sw = Math.max(3, r * 0.055);
  return (
    <g>
      {paper && <circle cx={cx} cy={cy} r={r} fill={paper} opacity="0.0" />}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink} strokeWidth={sw} />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.88}
        fill="none"
        stroke={ink}
        strokeWidth={sw * 0.45}
      />
      {dots.map((d, i) => (
        <g key={i}>
          <circle
            cx={d.x}
            cy={d.y}
            r={r * 0.075}
            fill="none"
            stroke={ink}
            strokeWidth={sw * 0.5}
          />
          <circle cx={d.x} cy={d.y} r={r * 0.075} fill={ink} opacity={d.on} />
        </g>
      ))}
      {!small && null}
      <text
        x={cx}
        y={cy + (glyphSize ?? r * 0.9) * 0.34}
        textAnchor="middle"
        fontFamily={glyph === 'R' ? LATIN : ARABIC}
        fontWeight={700}
        fontSize={glyphSize ?? r * 0.9}
        fill={ink}
      >
        {glyph}
      </text>
    </g>
  );
};
