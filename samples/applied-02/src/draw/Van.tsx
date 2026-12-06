import React from 'react';
import { C } from '../theme';

// A delivery van in side view, 300 x 170 local units, facing right.
export const Van: React.FC<{
  x: number;
  y: number;
  scale: number;
  dir?: 1 | -1;
  f: number;
}> = ({ x, y, scale, dir = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${scale * dir} ${scale})`}>
    <ellipse
      cx="150"
      cy="168"
      rx="170"
      ry="16"
      fill="#000"
      opacity="0.4"
      filter="url(#b12)"
    />
    <path
      d="M0 150 L0 30 Q0 10 22 10 L190 10 L190 60 L250 62 Q290 80 300 120
      L300 150 Z"
      fill={C.black}
    />
    <path
      d="M0 150 L0 30 Q0 10 22 10 L70 10 L40 150 Z"
      fill="#fff"
      opacity="0.1"
    />
    <path
      d="M200 66 L248 68 Q276 84 282 114 L200 114 Z"
      fill={C.creamLo}
      opacity="0.85"
    />
    <rect x="16" y="52" width="150" height="56" rx="10" fill={C.orange} />
    <circle
      cx="48"
      cy="80"
      r="14"
      fill="none"
      stroke={C.black}
      strokeWidth="4"
    />
    <rect x="0" y="136" width="300" height="14" fill="#000" opacity="0.35" />
    {[70, 232].map((cx) => (
      <g key={cx} transform={`translate(${cx} 150) rotate(${f * -14 * dir})`}>
        <circle r="30" fill="#0E0B09" />
        <circle r="14" fill={C.creamLo} />
        <rect x="-3" y="-14" width="6" height="28" fill={C.black3} />
      </g>
    ))}
  </g>
);
