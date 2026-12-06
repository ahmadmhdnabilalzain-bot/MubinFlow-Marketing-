import React from 'react';
import { C } from '../theme';

// A cup and saucer on a step: key light top left, steam seeded by frame.
export const Cup: React.FC<{
  x: number;
  y: number;
  scale: number;
  f: number;
}> = ({ x, y, scale, f }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse
      cx="0"
      cy="8"
      rx="190"
      ry="26"
      fill="#000"
      opacity="0.45"
      filter="url(#b12)"
    />
    <ellipse cx="0" cy="0" rx="170" ry="24" fill={C.creamLo} />
    <ellipse cx="0" cy="-6" rx="170" ry="22" fill={C.cream} />
    <ellipse cx="0" cy="-10" rx="98" ry="12" fill={C.creamLo} />
    <path d="M-110 -150 L110 -150 L92 -20 Q0 4 -92 -20 Z" fill="url(#labelG)" />
    <path
      d="M110 -125 q52 0 52 40 q0 40 -64 38"
      stroke={C.cream}
      strokeWidth="18"
      fill="none"
    />
    <path
      d="M-110 -150 L-92 -20 Q-98 -60 -96 -150 Z"
      fill="#fff"
      opacity="0.35"
    />
    <path
      d="M92 -20 Q0 4 -92 -20 L-80 -8 Q0 14 80 -8 Z"
      fill="#000"
      opacity="0.12"
    />
    <ellipse cx="0" cy="-150" rx="110" ry="19" fill={C.creamLo} />
    <ellipse cx="0" cy="-148" rx="98" ry="15" fill="#2A1509" />
    <ellipse cx="-22" cy="-153" rx="46" ry="5" fill="#fff" opacity="0.13" />
    <Steam f={f} />
  </g>
);

const Steam: React.FC<{ f: number }> = ({ f }) => (
  <g filter="url(#b12)" fill="none" strokeLinecap="round">
    {[-40, 5, 48].map((x0, i) => {
      const ph = f * 0.07 + i * 2.1;
      const sw = Math.sin(ph) * 22;
      const rise = 0.5 + 0.5 * Math.sin(f * 0.04 + i);
      return (
        <path
          key={i}
          d={`M${x0} -165 q${28 + sw} -70 0 -140 q${-28 - sw} -70 ${sw} -150`}
          stroke={C.cream}
          strokeWidth={26 - i * 3}
          opacity={0.22 + 0.16 * rise}
        />
      );
    })}
  </g>
);
