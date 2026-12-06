import React from 'react';
import { C } from '../theme';

// A front door seen square on: frame, slab, four panels, a handle.
export const Door: React.FC<{ x: number; y: number; w: number; h: number }> = ({
  x,
  y,
  w,
  h,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-26} width={w + 52} height={h + 26} fill={C.creamLo} />
    <rect
      x={-26}
      y={-26}
      width={w + 52}
      height={h + 26}
      fill="#000"
      opacity="0.08"
    />
    <rect width={w} height={h} fill="url(#doorG)" />
    {[0, 1].map((r) =>
      [0, 1].map((c) => (
        <g key={`${r}${c}`}>
          <rect
            x={50 + c * (w / 2 - 25)}
            y={60 + r * (h / 2 - 30)}
            width={w / 2 - 75}
            height={h / 2 - 90}
            fill="#000"
            opacity="0.22"
          />
          <rect
            x={56 + c * (w / 2 - 25)}
            y={66 + r * (h / 2 - 30)}
            width={w / 2 - 87}
            height={h / 2 - 102}
            fill="none"
            stroke="#fff"
            strokeOpacity="0.07"
            strokeWidth="3"
          />
        </g>
      )),
    )}
    <circle cx={w - 60} cy={h * 0.52} r="22" fill={C.orangeHi} />
    <circle cx={w - 66} cy={h * 0.52 - 6} r="9" fill="#fff" opacity="0.4" />
    <rect x="0" y="0" width={w} height={h} fill="url(#doorLight)" />
  </g>
);

export const DoorDefs: React.FC = () => (
  <defs>
    <linearGradient id="doorG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#5A4030" />
      <stop offset="1" stopColor="#2A1B12" />
    </linearGradient>
    <linearGradient id="doorLight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={C.creamWarm} stopOpacity="0.22" />
      <stop offset="0.5" stopColor={C.creamWarm} stopOpacity="0" />
    </linearGradient>
  </defs>
);
