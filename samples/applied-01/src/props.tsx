import React from 'react';
import {C} from './theme';
import {Stamp} from './shapes';

// The shipping box in oblique view, about 430 x 320 around (0, 0).
// `lid` 0 = open, 1 = shut; `tape` 0..1 draws the tape strip.
export const Box: React.FC<{
  lid?: number; tape?: number; sticker?: number; children?: React.ReactNode;
}> = ({lid = 1, tape = 1, sticker = 1, children}) => (
  <g>
    <polygon points="-215,-100 145,-100 215,-140 -145,-140"
      fill={C.dark} />
    {children}
    <polygon points="-215,-100 145,-100 145,180 -215,180" fill={C.black} />
    <polygon points="145,-100 215,-140 215,140 145,180" fill={C.lift} />
    <g transform={`translate(0 -140) scale(1 ${lid}) translate(0 140)`}>
      <polygon points="-215,-100 145,-100 215,-140 -145,-140"
        fill={C.lift} />
      <polygon points="-35,-100 5,-100 75,-140 35,-140" fill={C.cream}
        opacity={tape} />
    </g>
    <rect x="-35" y="-100" width="40" height={170 * tape * lid}
      fill={C.cream} />
    <g transform="translate(62 108) scale(0.30)" opacity={sticker}>
      <Stamp />
    </g>
  </g>
);

// The bag: orange, with a folded top and the stamp on its front.
export const Bag: React.FC = () => (
  <g>
    <rect x="-130" y="-190" width="260" height="380" rx="18"
      fill={C.orange} />
    <rect x="-130" y="-190" width="260" height="46" rx="14"
      fill={C.orangeDark} />
    <g transform="translate(0 30) scale(0.52)"><Stamp /></g>
  </g>
);

export const Door: React.FC = () => (
  <g>
    <rect x="-190" y="-340" width="380" height="660" fill={C.black} />
    <rect x="-170" y="-320" width="340" height="640" fill={C.cream} />
    <rect x="-130" y="-280" width="120" height="250" fill="none"
      stroke="#E4DDD2" strokeWidth="8" />
    <rect x="10" y="-280" width="120" height="250" fill="none"
      stroke="#E4DDD2" strokeWidth="8" />
    <rect x="-130" y="10" width="260" height="270" fill="none"
      stroke="#E4DDD2" strokeWidth="8" />
    <circle cx="124" cy="-10" r="16" fill={C.black} />
  </g>
);
