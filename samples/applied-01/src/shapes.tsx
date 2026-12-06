import React from 'react';
import {ARABIC, LATIN} from './fonts';
import {C, lerp} from './theme';
import copy from './copy.json';

// Mix a hex colour toward another by t (0..1), for bean shading.
export const shade = (hex: string, to: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  const m = (i: number) => Math.round(lerp(p(hex, i), p(to, i), t));
  return `rgb(${m(1)}, ${m(3)}, ${m(5)})`;
};

// A coffee bean, drawn at local size 200 x 300 around (0, 0).
export const Bean: React.FC<{fill: string; crease?: string}> = (
  {fill, crease},
) => (
  <g>
    <ellipse cx="0" cy="0" rx="100" ry="150" fill={fill} />
    <path d="M -10 -140 C 40 -70 -44 -20 4 52 S 34 112 14 142"
      fill="none" stroke={crease ?? shade(fill, C.black, 0.45)}
      strokeWidth="15" strokeLinecap="round" />
    <path d="M -72 -70 C -86 -20 -80 30 -62 78" fill="none"
      stroke={shade(fill, C.cream, 0.28)} strokeWidth="11"
      strokeLinecap="round" opacity="0.7" />
  </g>
);

// Compact mark: an "R" inside a stamp ring (brand guidelines).
export const Mark: React.FC<{size: number; color: string}> = (
  {size, color},
) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <circle r="44" fill="none" stroke={color} strokeWidth="6" />
    <text y="19" textAnchor="middle" fontFamily={LATIN} fontWeight="700"
      fontSize="54" fill={color}>R</text>
  </svg>
);

// The roast-date stamp. Drawn at diameter 380 around (0, 0).
export const Stamp: React.FC<{rot?: number}> = ({rot = 0}) => {
  const s = copy.stamp;
  const ring = `${s.ring} · ${s.ring} · ${s.ring} · `;
  return (
    <g>
      <circle r="190" fill={C.orange} />
      <circle r="132" fill="none" stroke={C.black} strokeWidth="4" />
      <path id="rim" d="M 0 -160 A 160 160 0 1 1 -0.01 -160" fill="none" />
      <g transform={`rotate(${rot})`}>
        <text fontFamily={LATIN} fontWeight="700" fontSize="30"
          fill={C.black} textLength="995" lengthAdjust="spacing">
          <textPath href="#rim" startOffset="0">{ring}</textPath>
        </text>
      </g>
      <text y="-52" textAnchor="middle" fontFamily={ARABIC}
        fontWeight="700" fontSize="54" fill={C.black} direction="rtl">
        {s.dayAr}</text>
      <text y="38" textAnchor="middle" fontFamily={LATIN}
        fontWeight="700" fontSize="96" fill={C.black}>{s.day}</text>
      <text y="94" textAnchor="middle" fontFamily={LATIN}
        fontWeight="700" fontSize="52" fill={C.black}>{s.date}</text>
    </g>
  );
};
