import React from 'react';
import { ARABIC, LATIN } from '../fonts';
import { C } from '../theme';
import { Stamp } from './Stamp';

// A drawn stand-in for the client's packshot: stand-up pouch, front view,
// 540 x 720 local units. Label, valve and stamp are assumed for the sample.
const BODY =
  'M34 0 L506 0 Q520 70 528 150 Q542 330 540 600 ' +
  'Q540 700 470 716 L70 716 Q0 700 0 600 Q-2 330 12 150 Q20 70 34 0 Z';

export const Bag: React.FC<{
  x: number;
  y: number;
  scale: number;
  shadow?: number;
}> = ({ x, y, scale, shadow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse
      cx="300"
      cy="722"
      rx="330"
      ry="34"
      fill="#000"
      opacity={0.5 * shadow}
      filter="url(#b30)"
    />
    <path
      d="M150 700 L690 724 L640 770 L120 740 Z"
      fill="#000"
      opacity={0.22 * shadow}
      filter="url(#b60)"
    />
    <path d={BODY} fill="url(#bagG)" />
    <path d={BODY} fill="url(#bagV)" />
    <path d="M34 0 L506 0 L506 40 L34 40 Z" fill={C.orangeLo} opacity="0.55" />
    {[10, 20, 30].map((y0) => (
      <line
        key={y0}
        x1="40"
        x2="500"
        y1={y0}
        y2={y0}
        stroke="#000"
        strokeOpacity="0.18"
        strokeWidth="2"
      />
    ))}
    <path
      d="M30 60 Q80 360 40 640"
      stroke="#fff"
      strokeOpacity="0.22"
      strokeWidth="26"
      fill="none"
      filter="url(#b12)"
    />
    <path
      d="M500 80 Q520 360 506 640"
      stroke="#000"
      strokeOpacity="0.22"
      strokeWidth="30"
      fill="none"
      filter="url(#b12)"
    />
    <path
      d="M120 120 Q180 200 150 300"
      stroke="#000"
      strokeOpacity="0.12"
      strokeWidth="6"
      fill="none"
      filter="url(#b4)"
    />
    <path
      d="M390 150 Q330 260 370 380"
      stroke="#000"
      strokeOpacity="0.12"
      strokeWidth="6"
      fill="none"
      filter="url(#b4)"
    />
    <Label />
    <ellipse
      cx="150"
      cy="100"
      rx="70"
      ry="120"
      fill="#fff"
      opacity="0.12"
      filter="url(#b30)"
    />
    <path
      d="M70 716 Q0 700 0 600 L0 560 Q40 690 120 700 Z"
      fill="#000"
      opacity="0.18"
      filter="url(#b12)"
    />
  </g>
);

const Label: React.FC = () => (
  <g>
    <rect
      x="62"
      y="150"
      width="416"
      height="430"
      rx="30"
      fill="#000"
      opacity="0.25"
      transform="translate(6 8)"
      filter="url(#b12)"
    />
    <rect x="62" y="150" width="416" height="430" rx="30" fill="url(#labelG)" />
    <circle cx="418" cy="98" r="25" fill={C.black2} />
    <circle
      cx="418"
      cy="98"
      r="15"
      fill="none"
      stroke={C.black3}
      strokeWidth="3"
    />
    <text
      x="270"
      y="290"
      textAnchor="middle"
      fontFamily={ARABIC}
      fontWeight={700}
      fontSize="124"
      fill={C.black}
      direction="rtl"
    >
      رمال
    </text>
    <text
      x="270"
      y="352"
      textAnchor="middle"
      fontFamily={LATIN}
      fontWeight={700}
      fontSize="34"
      fill={C.black}
      letterSpacing="5"
    >
      RIMAL ROASTERY
    </text>
    <line
      x1="120"
      x2="420"
      y1="386"
      y2="386"
      stroke={C.orange}
      strokeWidth="4"
    />
    <Stamp
      cx={270}
      cy={482}
      r={70}
      lit={1}
      ink={C.orange}
      paper={C.creamWarm}
      small
    />
  </g>
);
